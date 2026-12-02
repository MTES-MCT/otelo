import { Injectable, Logger } from '@nestjs/common'
import { auth } from '~/auth/better-auth'
import { anonymizeEmail } from '~/common/utils/email-anonymizer'
import { env } from '~/config/env'
import { PrismaService } from '~/db/prisma.service'
import { Prisma, UserType } from '~/generated/prisma/client'
import { TUpdateUserType } from '~/schemas/users/update-user'
import { TUser } from '~/schemas/users/user'

const fieldsWithoutPassword = {
  id: true,
  email: true,
  name: true,
  image: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
  firstname: true,
  lastname: true,
  role: true,
  lastLoginAt: true,
  hasAccess: true,
  engaged: true,
  type: true,
  referent: true,
  region: true,
} satisfies Prisma.UserSelect

const SORTABLE_FIELDS: Record<string, string> = {
  fullName: 'firstname',
  email: 'email',
  role: 'role',
  createdAt: 'createdAt',
  lastLoginAt: 'lastLoginAt',
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name)

  constructor(private readonly prisma: PrismaService) {}

  async isEmailInWhitelist(email: string): Promise<boolean> {
    const whitelistEntry = await this.prisma.userWhitelist.findUnique({
      where: { email },
    })
    return !!whitelistEntry
  }

  async list(
    page = 1,
    limit = 25,
    sortBy?: string,
    sortOrder?: 'asc' | 'desc',
  ): Promise<{ users: TUser[]; userCount: number; page: number; limit: number; totalPages: number }> {
    const prismaField = sortBy ? SORTABLE_FIELDS[sortBy] : undefined
    const orderBy: Prisma.UserOrderByWithRelationInput | undefined = prismaField ? { [prismaField]: sortOrder ?? 'asc' } : undefined

    const [users, userCount] = await Promise.all([
      this.prisma.user.findMany({
        select: fieldsWithoutPassword,
        skip: (page - 1) * limit,
        take: limit,
        ...(orderBy && { orderBy }),
      }),
      this.prisma.user.count(),
    ])

    return {
      users,
      userCount,
      page,
      limit,
      totalPages: Math.ceil(userCount / limit),
    }
  }

  async updateAccess(id: string, hasAccess: boolean): Promise<TUser> {
    if (!hasAccess) {
      await this.prisma.session.deleteMany({ where: { userId: id } })
    }
    return this.prisma.user.update({
      data: { hasAccess },
      where: { id },
      select: fieldsWithoutPassword,
    })
  }

  async updateRegion(id: string, region: string | null): Promise<TUser> {
    return this.prisma.user.update({
      data: { region },
      where: { id },
      select: fieldsWithoutPassword,
    })
  }

  async findByEmail(email: string): Promise<TUser | null> {
    return this.prisma.user.findUnique({
      where: { email },
      select: fieldsWithoutPassword,
    })
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<TUser> {
    return this.prisma.user.update({
      data,
      select: fieldsWithoutPassword,
      where: { id },
    })
  }

  async create(user: Prisma.UserCreateInput): Promise<TUser> {
    return this.prisma.user.create({
      data: user,
      select: fieldsWithoutPassword,
    })
  }

  async getByToken(sessionToken: string): Promise<TUser> {
    return this.prisma.user.findFirstOrThrow({
      select: fieldsWithoutPassword,
      where: {
        sessions: { some: { token: sessionToken } },
      },
    })
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } })
  }

  async search(query: string): Promise<{ users: TUser[]; userCount: number; page: number; limit: number; totalPages: number }> {
    const where: Prisma.UserWhereInput = {
      OR: [
        { firstname: { contains: query, mode: 'insensitive' } },
        { lastname: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
      ],
    }

    const [users, userCount] = await Promise.all([
      this.prisma.user.findMany({ select: fieldsWithoutPassword, where }),
      this.prisma.user.count({ where }),
    ])

    return { users, userCount, page: 1, limit: userCount, totalPages: 1 }
  }

  async exportCsv(): Promise<TUser[]> {
    return this.prisma.user.findMany({
      select: fieldsWithoutPassword,
    })
  }

  /**
   * Type d'organisation déclaré par l'utilisateur lui-même.
   *
   * Ce type est déclaratif : il ne donne à lui seul aucun droit. L'accès au pilotage d'un compte
   * DREAL tient à la région que seul un administrateur rattache. Changer de type efface cette
   * région, pour qu'elle ne survive pas au changement et ne s'applique qu'au type pour lequel
   * l'administrateur l'a accordée.
   */
  async updateType(id: string, { type }: TUpdateUserType): Promise<TUser> {
    return this.prisma.$transaction(async (tx) => {
      const current = await tx.user.findUniqueOrThrow({ where: { id }, select: { type: true } })

      return tx.user.update({
        data: { type, ...(current.type !== type && { region: null }) },
        where: { id },
        select: fieldsWithoutPassword,
      })
    })
  }

  /** Idempotent : la première date de fin est conservée si le didacticiel est rejoué. */
  async markTutorialCompleted(id: string): Promise<void> {
    await this.prisma.user.updateMany({
      data: { tutorialCompletedAt: new Date() },
      where: { id, tutorialCompletedAt: null },
    })
  }

  /** Idempotent : la date du premier affichage de la présentation est conservée. */
  async markWelcomeSeen(id: string): Promise<void> {
    await this.prisma.user.updateMany({
      data: { welcomeSeenAt: new Date() },
      where: { id, welcomeSeenAt: null },
    })
  }

  /**
   * Crée les comptes d'un import CSV, un par un, et leur envoie le lien de création de mot de passe.
   *
   * Une création en échec (contrainte, base indisponible) arrêtait auparavant tout l'import en
   * erreur 500, sans dire quelles lignes avaient déjà été créées. Chaque ligne est désormais
   * traitée indépendamment : les adresses en échec sont renvoyées dans `failed`.
   */
  async importUsersFromCsv(
    rows: Array<{ email: string; referent?: string; name: string; firstname: string; lastname: string; type?: UserType }>,
  ): Promise<{ created: number; skipped: number; failed: string[] }> {
    let created = 0
    let skipped = 0
    const failed: string[] = []

    for (const row of rows) {
      const email = row.email.toLowerCase().trim()

      try {
        const existing = await this.prisma.user.findUnique({ where: { email } })
        if (existing) {
          skipped++
          continue
        }

        await this.prisma.user.create({
          data: {
            email,
            name: row.name,
            firstname: row.firstname,
            lastname: row.lastname,
            referent: row.referent || null,
            type: row.type ?? null,
            hasAccess: true,
            emailVerified: true,
          },
        })
      } catch (error) {
        this.logger.error(`Import CSV : création impossible pour ${anonymizeEmail(email)}`, error)
        failed.push(email)
        continue
      }

      try {
        await auth.api.requestPasswordReset({
          body: {
            email,
            redirectTo: `${env.CLIENT_BASE_URL}/modification-mot-de-passe`,
          },
        })
      } catch (error) {
        this.logger.error(`Failed to send import email to ${anonymizeEmail(email)}`, error)
      }

      created++
    }

    return { created, skipped, failed }
  }
}
