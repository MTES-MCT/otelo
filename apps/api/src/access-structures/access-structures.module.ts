import { Module } from '@nestjs/common'
import { PrismaModule } from '~/db/prisma.module'
import { PublicAccessStructuresController } from './public-access-structures.controller'
import { PublicAccessStructuresService } from './public-access-structures.service'

@Module({
  imports: [PrismaModule],
  controllers: [PublicAccessStructuresController],
  providers: [PublicAccessStructuresService],
})
export class AccessStructuresModule {}
