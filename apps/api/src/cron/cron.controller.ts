import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { AccessControl } from '~/common/decorators/control-access.decorator'
import { ExcludeOpenApi } from '~/common/decorators/exclude-open-api.decorator'
import { CronService } from '~/cron/cron.service'
import { Role } from '~/generated/prisma/enums'

@Controller('cron')
@ExcludeOpenApi()
export class CronController {
  constructor(private readonly cronService: CronService) {}

  // POST : la synchronisation modifie les accès. En GET, un simple lien suivi par un administrateur
  // connecté (les cookies SameSite=Lax accompagnent une navigation) suffisait à la déclencher.
  @Post('synchro')
  @AccessControl({
    roles: [Role.ADMIN],
  })
  @HttpCode(HttpStatus.OK)
  synchroDS() {
    return this.cronService.handleUserAccessUpdate()
  }
}
