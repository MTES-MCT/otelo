import { Controller, Get, Header } from '@nestjs/common'
import { AllowAnonymous } from '@thallesp/nestjs-better-auth'
import { ExcludeOpenApi } from '~/common/decorators/exclude-open-api.decorator'
import { PublicAccessStructuresService } from './public-access-structures.service'

@ExcludeOpenApi()
@Controller('access-structures')
export class PublicAccessStructuresController {
  constructor(private readonly publicAccessStructuresService: PublicAccessStructuresService) {}

  /** Structures autorisées à utiliser Otelo (nom, nature, région), ouvertes à tous pour la carte des accès. */
  @AllowAnonymous()
  @Get('/public')
  @Header('Cache-Control', 'public, max-age=3600')
  async getPublicAccessStructures() {
    return this.publicAccessStructuresService.getCachedPublicAccessStructures()
  }
}
