import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Request } from 'express'
import { Role } from '~/generated/prisma/enums'
import { TUser } from '~/schemas/users/user'

interface RequestWithSession extends Request {
  user: TUser
  /** Posée par le guard global de better-auth ; `impersonatedBy` n'est renseigné que pendant une impersonation. */
  session?: { session?: { impersonatedBy?: string | null } } | null
}

@Injectable()
export class EpciNeighborsAccessGuard implements CanActivate {
  private readonly allowedEmails: string[]

  constructor(private readonly configService: ConfigService) {
    const raw = this.configService.get<string>('EPCI_NEIGHBORS_ALLOWED_EMAILS') ?? ''
    this.allowedEmails = raw
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  }

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithSession>()
    const user = request.user

    // Seul un administrateur peut impersonner (plugin admin de better-auth) : l'impersonation vaut
    // donc l'accès administrateur, comme dans AuthorizationGuard. L'ancien `request.impersonator`
    // n'était renseigné nulle part, si bien qu'un administrateur impersonnant perdait cet accès.
    if (user.role === Role.ADMIN || request.session?.session?.impersonatedBy) {
      return true
    }

    return this.allowedEmails.includes(user.email.toLowerCase())
  }
}
