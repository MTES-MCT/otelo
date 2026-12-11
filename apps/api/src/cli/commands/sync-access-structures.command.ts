import { Injectable } from '@nestjs/common'
import { CronService } from '~/cron/cron.service'
import { PrismaService } from '~/db/prisma.service'

/**
 * Lance à la demande la synchronisation Démarches Simplifiées du cron, qui ne tourne qu'en production :
 * remplit `access_structures` (carte des accès) et ouvre l'accès des utilisateurs des dossiers acceptés.
 */
@Injectable()
export class SyncAccessStructuresCommand {
  constructor(
    private readonly cronService: CronService,
    private readonly prisma: PrismaService,
  ) {}

  async execute(): Promise<void> {
    console.log('Synchronisation des dossiers Démarches Simplifiées…')
    await this.cronService.processAllDossiers()

    const count = await this.prisma.accessStructure.count()
    if (count === 0) {
      throw new Error('aucune structure autorisée en base après la synchronisation (voir les erreurs ci-dessus)')
    }
    const latest = await this.prisma.accessStructure.aggregate({ _max: { syncedAt: true } })
    console.log(`✓ ${count} structures autorisées en base (synchronisées le ${latest._max.syncedAt?.toLocaleString('fr-FR')})`)
  }
}
