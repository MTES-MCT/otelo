import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { fromNodeHeaders } from 'better-auth/node'
import { Request } from 'express'
import { AuthService } from '~/auth/auth.service'
import { auth, type Session as TSession } from '~/auth/better-auth'
import { ACCESS_CONTROL_KEY, TModelAccess } from '~/common/decorators/control-access.decorator'
import { Role, UserType } from '~/generated/prisma/enums'
import { TUser } from '~/schemas/users/user'

@Injectable()
export class AuthorizationGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { session?: unknown }>()

    const session = await this.resolveSession(request)
    const user = session?.user
    const modelAccess = this.reflector.getAllAndOverride<TModelAccess>(ACCESS_CONTROL_KEY, [context.getHandler(), context.getClass()])

    if (!user) {
      if (!modelAccess) {
        return true
      }
      return false
    }

    const isImpersonating = session?.session?.impersonatedBy

    if (isImpersonating || user.role === Role.ADMIN) {
      return true
    }

    if (!user.hasAccess) {
      return false
    }

    if (!modelAccess) {
      return true
    }

    // Rôle *ou* type de compte : les deux voies sont alternatives, pas cumulatives.
    const allowedByRole = this.authService.hasRole(user as unknown as TUser, modelAccess.roles)
    const allowedByType = modelAccess.userTypes?.includes((user as unknown as TUser).type as UserType) ?? false

    if (!allowedByRole && !allowedByType) {
      return false
    }

    if (modelAccess.entity) {
      return this.authService.canAccessEntity(modelAccess.entity, modelAccess.paramName || '', user as unknown as TUser, request)
    }

    return true
  }

  /**
   * Session de la requête.
   *
   * Le guard global de better-auth (@thallesp/nestjs-better-auth) l'a déjà lue et posée sur
   * `request.session` (objet, ou null sans session) : on la réutilise plutôt que de refaire la
   * même lecture en base à chaque requête. Si ce guard n'est pas passé, on la lit nous-mêmes.
   */
  private async resolveSession(request: Request & { session?: unknown }): Promise<TSession | null> {
    if (typeof request.session === 'object') {
      return request.session as TSession | null
    }

    return auth.api.getSession({
      headers: fromNodeHeaders(request.headers),
    })
  }
}
