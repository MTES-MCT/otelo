import { Injectable } from '@nestjs/common'
import { type TPublicAccessStructures, ZPublicAccessStructures } from '@otelo/shared'
import { normalizeLabel } from '~/cron/access-structures'
import { PrismaService } from '~/db/prisma.service'

/** Durée de vie du cache : la table n'est reconstruite qu'à la synchronisation, toutes les 12 heures. */
export const PUBLIC_ACCESS_STRUCTURES_TTL_MS = 5 * 60 * 1000

/** Clé de dédoublonnage : une structure ayant déposé plusieurs demandes acceptées n'apparaît qu'une fois par région. */
const dedupKey = (name: string, regionCode: string | null) => `${normalizeLabel(name).replace(/[^a-z0-9]/g, '')}|${regionCode ?? ''}`

/**
 * Structures autorisées à utiliser Otelo, pour la carte publique des accès.
 *
 * Seuls sortent le nom de la structure, sa nature et sa région, lus dans les dossiers acceptés :
 * ni adresse e-mail, ni référent, ni numéro de dossier. Le passage final par `ZPublicAccessStructures.parse`
 * (objets stricts) fait échouer la requête plutôt que de laisser fuir une clé ajoutée par erreur.
 */
@Injectable()
export class PublicAccessStructuresService {
  constructor(private readonly prisma: PrismaService) {}

  private cached: { value: TPublicAccessStructures; expiresAt: number } | null = null

  async getCachedPublicAccessStructures(): Promise<TPublicAccessStructures> {
    if (this.cached && this.cached.expiresAt > Date.now()) {
      return this.cached.value
    }
    const value = await this.getPublicAccessStructures()
    this.cached = { value, expiresAt: Date.now() + PUBLIC_ACCESS_STRUCTURES_TTL_MS }
    return value
  }

  async getPublicAccessStructures(): Promise<TPublicAccessStructures> {
    // Les plus récentes d'abord : en cas de doublon, l'orthographe de la dernière demande acceptée l'emporte.
    const rows = await this.prisma.accessStructure.findMany({
      select: { name: true, nature: true, regionCode: true, syncedAt: true },
      orderBy: [{ acceptedAt: { sort: 'desc', nulls: 'last' } }, { dossierNumber: 'desc' }],
    })

    const structures = new Map<string, { name: string; nature: (typeof rows)[number]['nature']; regionCode: string | null }>()
    for (const { name, nature, regionCode } of rows) {
      const key = dedupKey(name, regionCode)
      if (!structures.has(key)) structures.set(key, { name, nature, regionCode })
    }

    const syncedAt = rows.reduce<Date | null>((latest, row) => (!latest || row.syncedAt > latest ? row.syncedAt : latest), null)

    return ZPublicAccessStructures.parse({
      syncedAt: syncedAt?.toISOString() ?? null,
      structures: [...structures.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' })),
    })
  }
}
