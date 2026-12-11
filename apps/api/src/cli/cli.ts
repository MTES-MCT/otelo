#!/usr/bin/env node

import { NestFactory } from '@nestjs/core'
import { Command } from 'commander'
import { CliModule } from './cli.module'
import { AmfParityCommand } from './commands/amf-parity.command'
import { BackfillEpciContoursCommand } from './commands/backfill-epci-contours.command'
import { BackfillEpcisGeoCommand } from './commands/backfill-epcis-geo.command'
import { ImportBackupCommand } from './commands/import-backup.command'
import { ImportCsvCommand } from './commands/import-csv.command'
import { ImportProjectionsCommand } from './commands/import-projections.command'
import { RecalculateResultsCommand } from './commands/recalculate-results.command'
import { SyncAccessStructuresCommand } from './commands/sync-access-structures.command'
import { SyncDocurbaCommand } from './commands/sync-docurba.command'
import { UpdateUserTypesCommand } from './commands/update-user-types.command'

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(CliModule, {
    logger: ['error', 'warn'],
  })

  const program = new Command()
  program.name('otelo-cli').description('CLI pour la gestion de la base de données Otelo').version('1.0.0')

  program
    .command('import-backup')
    .description('Importe le dernier backup Scalingo dans la base de données locale')
    .action(async () => {
      try {
        const command = app.get(ImportBackupCommand)
        await command.execute()
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('recalculate-results')
    .description(
      [
        'Recalcule les résultats enrichis de simulation (stock B11-B15, flux, sitadel, données par année).',
        '',
        'Par défaut, fonctionne en dry-run (aucune écriture en base).',
        'Utiliser --write pour persister les résultats en base.',
        '',
        'Exemples :',
        '  pnpm -F api cli recalculate-results                         # dry-run sur toutes les simulations',
        '  pnpm -F api cli recalculate-results --write                  # écriture en base pour toutes',
        '  pnpm -F api cli recalculate-results --simulation-id <uuid>   # dry-run sur une seule',
        '  pnpm -F api cli recalculate-results --simulation-id <uuid> --write',
      ].join('\n'),
    )
    .option('--simulation-id <id>', 'Recalculer une seule simulation')
    .option('--write', 'Persister les résultats en base (sans ce flag = dry-run)')
    .action(async (options) => {
      try {
        const command = app.get(RecalculateResultsCommand)
        await command.execute({
          simulationId: options.simulationId,
          dryRun: !options.write,
        })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('import-projections')
    .description(
      [
        'Importe les classeurs « Projections détaillées » Omphale (population et ménages) dans les tables projection_*.',
        '',
        'Par défaut, fonctionne en dry-run (aucune écriture en base).',
        'Utiliser --write pour insérer en base.',
        '',
        'Le millésime doit exister dans data_pack_versions ; par défaut, le millésime actif est utilisé.',
        'Les zones doivent avoir été créées par la migration du référentiel (table projection_zones).',
        '',
        "L'import est idempotent : chaque feuille purge les lignes du couple millésime × niveau avant insertion.",
        'En cas d’échec en cours de route, relancer la seule feuille concernée avec --only.',
        '',
        'Exemples :',
        '  pnpm -F api cli import-projections --epci-file ./Projections_EPCI_indicateurs_final.xlsx',
        '  pnpm -F api cli import-projections --bh-file ./Projections_BH_indicateurs_final.xlsx --millesime 2022 --write',
        '  pnpm -F api cli import-projections --bh-file ./bh.xlsx --only Menages_typologie --write',
        '  pnpm -F api cli import-projections --epci-file ./epci.xlsx --bh-file ./bh.xlsx \\',
        '      --passage-file "./Table de passage EPCI - BH.xlsx" --emit-zones-sql ./zones.sql',
      ].join('\n'),
    )
    .option('--epci-file <path>', 'Classeur des projections au niveau EPCI')
    .option('--bh-file <path>', "Classeur des projections au niveau bassin d'habitat")
    .option('--millesime <value>', 'Millésime cible (défaut : millésime actif). Doit exister en base.')
    .option(
      '--only <sheet>',
      'Limiter à une feuille (répétable) : Population_totale, Population_sexe, Population_age_sexe, Population_agegrp, Menages_totaux, Menages_typologie',
      (val: string, prev: string[]) => prev.concat(val),
      [] as string[],
    )
    .option('--write', 'Écrire en base (sans ce flag : dry-run)')
    .option('--emit-zones-sql <path>', 'Générer le bloc VALUES du référentiel de zones au lieu d’importer')
    .option('--passage-file <path>', 'Table de passage EPCI - BH.xlsx (requis avec --emit-zones-sql)')
    .action(async (options) => {
      try {
        const command = app.get(ImportProjectionsCommand)
        await command.execute({
          epciFile: options.epciFile,
          bhFile: options.bhFile,
          millesime: options.millesime,
          only: options.only,
          write: options.write || false,
          emitZonesSql: options.emitZonesSql,
          passageFile: options.passageFile,
        })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('import-csv')
    .description(
      [
        "Importe un fichier CSV dans une table de données d'Otelo.",
        '',
        'Par défaut, génère le SQL INSERT sans exécuter (mode dry-run).',
        'Utiliser --execute pour insérer directement en base locale.',
        'Utiliser --output <fichier.sql> pour écrire le SQL dans un fichier.',
        '',
        'Le SQL utilise ON CONFLICT DO NOTHING : les doublons sont ignorés.',
        'Supporte plusieurs fichiers CSV : les lignes sont fusionnées par clé primaire.',
        '',
        'Exemples :',
        '  pnpm -F api cli import-csv --table rp --csv ./data/rp.csv --millesime 2024',
        '  pnpm -F api cli import-csv --table rp --csv ./data/rp.csv --millesime 2024 --output import-rp.sql',
        '  pnpm -F api cli import-csv --table rp --csv ./data/rp.csv --millesime 2024 --execute',
        '  pnpm -F api cli import-csv --table homeless --csv ./data/homeless_rp.csv --csv ./data/homeless_sne.csv --millesime 2024',
        '  pnpm -F api cli import-csv --table data_pack_versions --csv ./data/versions.csv',
      ].join('\n'),
    )
    .requiredOption('--table <name>', 'Nom de la table PostgreSQL (ex: rp, sitadel, homeless...)')
    .requiredOption(
      '--csv <path>',
      'Chemin(s) du/des fichier(s) CSV (répétable)',
      (val: string, prev: string[]) => prev.concat(val),
      [] as string[],
    )
    .option('--millesime <value>', 'Millésime à injecter (ex: 2024). Créé automatiquement si inexistant.')
    .option('--execute', 'Exécuter le SQL directement en base (⚠ local uniquement !)')
    .option('--output <path>', 'Écrire le SQL dans un fichier au lieu de stdout')
    .option('--type <value>', 'Valeur à injecter dans la colonne "type" (ex: population, menages). Optionnel.')
    .action(async (options) => {
      try {
        const command = app.get(ImportCsvCommand)
        await command.execute({
          table: options.table,
          csv: options.csv,
          millesime: options.millesime,
          execute: options.execute || false,
          output: options.output,
          type: options.type,
        })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('update-user-types')
    .description(
      [
        'Met à jour en masse la typologie des utilisateurs à partir d’un fichier CSV ou Excel.',
        '',
        'Colonnes attendues : email, typologie',
        'Formats supportés : .csv, .xlsx',
        '',
        'Par défaut, fonctionne en dry-run (aucune écriture en base).',
        'Utiliser --write pour persister les résultats en base.',
        'Utiliser --verbose pour afficher le détail ligne par ligne.',
        '',
        'Exemples :',
        '  pnpm -F api cli update-user-types --file ./users.csv',
        '  pnpm -F api cli update-user-types --file ./users.xlsx --verbose',
        '  pnpm -F api cli update-user-types --file ./users.csv --write',
      ].join('\n'),
    )
    .requiredOption('--file <path>', 'Chemin du fichier CSV ou Excel')
    .option('--write', 'Persister les résultats en base (sans ce flag = dry-run)')
    .option('--verbose', 'Afficher le détail ligne par ligne')
    .action(async (options) => {
      try {
        const command = app.get(UpdateUserTypesCommand)
        await command.execute({
          file: options.file,
          dryRun: !options.write,
          verbose: options.verbose || false,
        })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('sync-docurba')
    .description('Télécharge les CSV Docurba, upsert en DB, ou restaure depuis DB si le download échoue')
    .option('--force', 'Forcer le re-téléchargement même si les fichiers sont déjà présents')
    .action(async (options) => {
      try {
        const command = app.get(SyncDocurbaCommand)
        await command.execute({ force: options.force || false })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('sync-access-structures')
    .description(
      [
        'Synchronise les dossiers Démarches Simplifiées, comme le cron de production :',
        'remplit les structures autorisées (carte des accès) et ouvre l’accès des utilisateurs des dossiers acceptés.',
        '',
        'Exemple :',
        '  pnpm -F api cli sync-access-structures',
      ].join('\n'),
    )
    .action(async () => {
      try {
        const command = app.get(SyncAccessStructuresCommand)
        await command.execute()
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('amf-parity')
    .description(
      [
        'Compare les résultats du questionnaire AMF (/flash) à ceux de simulations Otelo classiques paramétrées',
        "à l'identique et calculées comme sur la page de résultats, sur un panel de territoires et de réponses.",
        '',
        "Crée des simulations temporaires, rattachées à un consommateur d'API supprimé en fin de course :",
        'refuse de tourner si DATABASE_URL ne pointe pas sur une base locale.',
        '',
        'Code de sortie 1 dès qu’un poste dépasse la tolérance (1 logement/an ou --tolerance).',
        '',
        'Exemples :',
        '  pnpm -F api cli amf-parity                                   # 10 EPCI tirés au sort, 6 jeux de réponses chacun',
        '  pnpm -F api cli amf-parity --sample 40 --combos 3 --seed 7',
        '  pnpm -F api cli amf-parity --epcis 243100518,200041507 --combos all --output parite.csv',
      ].join('\n'),
    )
    .option('--epcis <codes>', 'Codes EPCI séparés par des virgules (remplace le tirage au sort)')
    .option('--sample <n>', "Nombre d'EPCI tirés au sort", '10')
    .option('--combos <n>', 'Jeux de réponses par EPCI, ou « all » pour les 72', '6')
    .option('--seed <n>', 'Graine du tirage au sort', '1')
    .option('--tolerance <ratio>', 'Écart relatif toléré, au-delà de 1 logement/an', '0.01')
    .option('--output <path>', 'Écrire le détail poste par poste dans un CSV')
    .action(async (options) => {
      try {
        const command = app.get(AmfParityCommand)
        const ok = await command.execute({
          epcis: options.epcis?.split(',').map((code: string) => code.trim()),
          sample: Number(options.sample),
          combos: options.combos === 'all' ? 'all' : Number(options.combos),
          seed: Number(options.seed),
          tolerance: Number(options.tolerance),
          output: options.output,
        })
        await app.close()
        process.exit(ok ? 0 : 1)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('backfill-epcis-geo')
    .description(
      [
        "Récupère les codes et noms de départements depuis l'API Geo pour chaque EPCI.",
        '',
        'Par défaut, fonctionne en dry-run (aucune écriture en base).',
        'Utiliser --write pour persister les résultats en base.',
        '',
        'Exemples :',
        '  pnpm -F api cli backfill-epcis-geo              # dry-run',
        '  pnpm -F api cli backfill-epcis-geo --write       # écriture en base',
      ].join('\n'),
    )
    .option('--write', 'Persister les résultats en base (sans ce flag = dry-run)')
    .action(async (options) => {
      try {
        const command = app.get(BackfillEpcisGeoCommand)
        await command.execute({ dryRun: !options.write })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  program
    .command('backfill-epci-contours')
    .description(
      [
        "Récupère le contour géographique de chaque EPCI depuis l'API Géo et le stocke en base.",
        '',
        "Alimente la carte de la page de résultats, qui interrogeait auparavant l'API Géo à chaque",
        "rendu. À lancer depuis un poste dont l'IP n'est pas limitée par l'API Géo (les conteneurs de",
        'la plateforme le sont), en pointant DATABASE_URL sur la base cible via un tunnel.',
        '',
        "Par défaut, ne traite que les EPCI sans contour et n'écrit rien (dry-run).",
        '',
        'Exemples :',
        '  pnpm -F api cli backfill-epci-contours                  # dry-run sur les EPCI sans contour',
        '  pnpm -F api cli backfill-epci-contours --write          # écriture en base',
        '  pnpm -F api cli backfill-epci-contours --write --force  # rafraîchit aussi les contours existants',
      ].join('\n'),
    )
    .option('--write', 'Persister les contours en base (sans ce flag = dry-run)')
    .option('--force', 'Rafraîchir aussi les EPCI qui ont déjà un contour')
    .action(async (options) => {
      try {
        const command = app.get(BackfillEpciContoursCommand)
        await command.execute({ dryRun: !options.write, force: options.force || false })
        await app.close()
        process.exit(0)
      } catch (error) {
        console.error('✗ Erreur fatale:', error instanceof Error ? error.message : error)
        await app.close()
        process.exit(1)
      }
    })

  await program.parseAsync(process.argv)
}

bootstrap().catch((error) => {
  console.error('✗ Erreur lors du démarrage du CLI:', error)
  process.exit(1)
})
