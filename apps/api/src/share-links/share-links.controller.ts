import { Controller, Get, HttpCode, HttpStatus, Param, Post, Req, UseGuards } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import { User } from '~/common/decorators/authenticated-user'
import { AccessControl } from '~/common/decorators/control-access.decorator'
import { RequestWithShareSimulationId, ShareTokenGuard } from '~/common/guards/share-token.guard'
import { Prisma, Role } from '~/generated/prisma/client'
import { TUser } from '~/schemas/users/user'
import { ShareLinksService } from './share-links.service'

/**
 * Plafond par minute et par visiteur des routes publiques d'un lien de partage. Chaque consultation
 * recalcule toutes les simulations du groupe : le plafond global (300/min) laissait un seul visiteur
 * saturer le moteur de calcul.
 */
const SHARE_LINK_RATE_LIMIT = 30

@Controller()
export class ShareLinksController {
  constructor(private readonly shareLinksService: ShareLinksService) {}

  @AccessControl({
    entity: Prisma.ModelName.Simulation,
    paramName: 'simulationId',
    roles: [Role.USER, Role.ADMIN],
  })
  @Get('simulations/:simulationId/share')
  @HttpCode(HttpStatus.OK)
  async getShareStatus(@Param('simulationId') simulationId: string) {
    return this.shareLinksService.getShareStatus(simulationId)
  }

  @AccessControl({
    entity: Prisma.ModelName.Simulation,
    paramName: 'simulationId',
    roles: [Role.USER, Role.ADMIN],
  })
  @Post('simulations/:simulationId/share/toggle')
  @HttpCode(HttpStatus.OK)
  async toggleShare(@Param('simulationId') simulationId: string, @User() { id: userId }: TUser) {
    return this.shareLinksService.toggleShare(simulationId, userId)
  }

  @AllowAnonymous()
  @Throttle({ default: { ttl: 60_000, limit: SHARE_LINK_RATE_LIMIT } })
  @UseGuards(ShareTokenGuard)
  @Get('share/:token')
  @HttpCode(HttpStatus.OK)
  async getSharedResults(@Req() req: RequestWithShareSimulationId) {
    return this.shareLinksService.getResultsByToken(req.shareSimulationId)
  }

  /**
   * Contours des EPCI de la simulation partagée, pour la carte. Passe par le token de partage
   * plutôt que par `/epcis/contours`, qui demande une session.
   */
  @AllowAnonymous()
  @Throttle({ default: { ttl: 60_000, limit: SHARE_LINK_RATE_LIMIT } })
  @UseGuards(ShareTokenGuard)
  @Get('share/:token/contours')
  @HttpCode(HttpStatus.OK)
  async getSharedContours(@Req() req: RequestWithShareSimulationId) {
    return this.shareLinksService.getContoursByToken(req.shareSimulationId)
  }
}
