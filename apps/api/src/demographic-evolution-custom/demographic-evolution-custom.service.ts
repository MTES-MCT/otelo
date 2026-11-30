import { BadRequestException, ForbiddenException, Injectable, UnprocessableEntityException } from '@nestjs/common'
import * as Papa from 'papaparse'
import { z } from 'zod'
import { ACCEPTED_CSV_MIMETYPES } from '~/common/utils/csv-upload'
import { parseDecimal } from '~/common/utils/parse-decimal'
import { PrismaService } from '~/db/prisma.service'
import { DemographicEvolutionOmphaleCustom, Prisma } from '~/generated/prisma/client'
import {
  TCreateDemographicEvolutionCustomDto,
  TDemographicEvolutionOmphaleCustom,
  ZDemographicEvolutionCustomFile,
} from '~/schemas/demographic-evolution-custom/demographic-evolution-custom'

/**
 * Le recalage sur la référence INSEE se fait à l'année de base du millésime : une projection
 * sans valeur non nulle pour cette année ne peut pas être utilisée par le calcul.
 */
function assertCoversBaseYear(data: Array<{ year: number; value: number }>, baseYear: number): void {
  if (!data.some((point) => point.year === baseYear && point.value !== 0)) {
    throw new BadRequestException(
      `Le fichier doit contenir la colonne MENAGES_${baseYear} (année de base du millésime), avec des valeurs non nulles.`,
    )
  }
}

@Injectable()
export class DemographicEvolutionCustomService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(userId: string, data: TCreateDemographicEvolutionCustomDto) {
    let baseMillesime: string

    if (data.scenarioId) {
      const ownedScenario = await this.prisma.scenario.findFirst({
        where: { id: data.scenarioId, userId },
        select: { millesime: true },
      })

      if (!ownedScenario) {
        throw new ForbiddenException('Accès refusé à ce scénario')
      }
      baseMillesime = ownedScenario.millesime
    } else {
      // Import fait avant la création du scénario : celui-ci prendra le millésime actif.
      baseMillesime = (await this.prisma.dataPackVersion.findFirstOrThrow({ where: { isActive: true }, select: { millesime: true } }))
        .millesime
    }

    assertCoversBaseYear(data.data, Number(baseMillesime))

    const existing = await this.prisma.demographicEvolutionOmphaleCustom.findFirst({
      where: {
        epciCode: data.epciCode,
        scenarioId: data.scenarioId || null,
        userId,
      },
    })

    if (existing) {
      // Update existing record
      return this.prisma.demographicEvolutionOmphaleCustom.update({
        where: { id: existing.id },
        data: {
          data: data.data,
          userId,
          updatedAt: new Date(),
        },
      })
    }

    // Create new record
    return this.prisma.demographicEvolutionOmphaleCustom.create({
      data: {
        data: data.data,
        userId,
        epciCode: data.epciCode,
        scenarioId: data.scenarioId,
      },
    })
  }

  async hasUserAccessTo(id: string, userId: string): Promise<boolean> {
    return !!(await this.prisma.demographicEvolutionOmphaleCustom.findFirst({
      where: { id, userId },
    }))
  }

  async findManyAndRecalibrate(userId: string, ids: string[], baseYear: number) {
    const condition = Prisma.sql`AND id IN (${Prisma.join(ids)})
          AND deoc.user_id = ${userId}`
    return this.findAndRecalibrate(condition, baseYear)
  }

  /**
   * Projection importée d'un EPCI pour un scénario, recalée sur la référence INSEE de l'année de base.
   *
   * `undefined` si le scénario n'a pas de projection importée pour cet EPCI : le calcul prend alors
   * les projections Omphale. Une projection importée mais inutilisable (année de base absente,
   * valeur nulle, référence INSEE manquante) lève une erreur : la remplacer en silence par Omphale
   * donnait des besoins faux sans que rien ne le signale.
   */
  async findFirstByScenarioAndEpci(scenarioId: string, epciCode: string, baseYear: number) {
    const condition = Prisma.sql`AND deoc.scenario_id = ${scenarioId} AND deoc.epci_code = ${epciCode}`
    const results = await this.findAndRecalibrate(condition, baseYear)

    if (results.length === 0) {
      const imported = await this.prisma.demographicEvolutionOmphaleCustom.findFirst({
        where: { scenarioId, epciCode },
        select: { id: true },
      })
      if (imported) {
        throw new UnprocessableEntityException(
          `La projection démographique importée pour l'EPCI ${epciCode} ne peut pas être recalée sur l'année ${baseYear} : ` +
            `le fichier doit contenir une valeur non nulle pour MENAGES_${baseYear}, et la projection INSEE de référence doit exister. ` +
            'Importez de nouveau un fichier couvrant cette année.',
        )
      }
    }

    // There should be only one result, given a scenarioId and epciCode
    if (results.length > 1) {
      throw new BadRequestException('More than one record found')
    }
    return results[0]
  }

  /**
   * Recalibrate values to the base year
   * @param sqlCondition
   * @param baseYear
   */
  async findAndRecalibrate(sqlCondition: Prisma.Sql, baseYear: number) {
    const baseYearStr = String(baseYear)
    return this.prisma.$queryRaw<Array<TDemographicEvolutionOmphaleCustom>>`
      WITH
        raw_data AS (
          SELECT
            deoc.*,
            deo.central_c AS reference_insee,
            elem ->> 'value' AS reference_custom
          FROM demographic_evolution_omphale_custom deoc
          INNER JOIN demographic_evolution_omphale deo
            ON deoc.epci_code = deo.epci_code AND deo.year = ${baseYear} AND deo.millesime = ${baseYearStr} AND deo.central_c IS NOT NULL,
          LATERAL jsonb_array_elements(deoc.data) AS elem
          WHERE elem ->> 'year' = ${baseYearStr}
            AND (elem ->> 'value')::numeric <> 0
          ${sqlCondition}
        )
      SELECT
        rd.id,
        rd.epci_code AS "epciCode",
        rd.scenario_id AS "scenarioId",
        jsonb_agg(
          jsonb_set(
            element, '{value}',
            to_jsonb(
              ROUND((element ->> 'value')::numeric / rd.reference_custom::numeric * rd.reference_insee::numeric)
            )
          )
          ORDER BY (element ->> 'year')::int
        ) AS data,
        rd.user_id AS "userId",
        rd.created_at AS "createdAt",
        rd.updated_at AS "updatedAt"
      FROM raw_data rd,
      LATERAL jsonb_array_elements(data) AS element
      GROUP BY rd.id, rd.epci_code, rd.scenario_id, rd.user_id, rd.created_at, rd.updated_at
    `
  }

  async delete(id: string, userId: string) {
    return this.prisma.demographicEvolutionOmphaleCustom.delete({
      where: { id, userId },
    })
  }

  async parseUploadedFile(buffer: Buffer, mimetype: string): Promise<DemographicEvolutionOmphaleCustom['data']> {
    // Même liste que le filtre de l'upload : Windows annonce souvent un .csv en application/vnd.ms-excel.
    if (!ACCEPTED_CSV_MIMETYPES.includes(mimetype)) {
      throw new BadRequestException('Unsupported file format. Please use CSV or Excel files.')
    }
    const text = buffer.toString('utf-8')

    // Parse CSV using Papaparse
    const parseResult = Papa.parse(text, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
    })

    if (parseResult.errors.length > 0) {
      throw new BadRequestException(`CSV parsing errors: ${parseResult.errors.map((e) => e.message).join(', ')}`)
    }

    const data = parseResult.data as Record<string, unknown>[]

    // Validate CSV structure using Zod
    try {
      // First validate that the CSV has the expected structure
      ZDemographicEvolutionCustomFile.parse(data)
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessage = error.issues.map((err) => err.message).join(', ')
        throw new BadRequestException(`Invalid CSV format: ${errorMessage}`)
      }
      throw error
    }

    // Extract MENAGES columns and calculate sums
    const yearData: Array<{ year: number; value: number }> = []
    const headers = Object.keys(data[0])

    // Find all MENAGES_{YEAR} columns
    const menagesColumns = headers.filter((header) => header.startsWith('MENAGES_'))

    for (const column of menagesColumns) {
      // Extract year from column name (MENAGES_2018 -> 2018)
      const yearMatch = column.match(/MENAGES_(\d{4})/)
      if (!yearMatch) continue

      const year = parseInt(yearMatch[1], 10)

      // Sum all values in this column
      let sum = 0
      for (const [index, row] of data.entries()) {
        let value: number | null
        try {
          value = parseDecimal(row[column])
        } catch {
          // +2: header line and 1-based numbering
          throw new BadRequestException(`Valeur invalide "${row[column]}" dans ${column}, ligne ${index + 2}`)
        }
        if (value !== null) {
          sum += value
        }
      }

      // Only include columns where sum is not zero
      if (sum !== 0) {
        yearData.push({ year, value: sum })
      }
    }

    // Sort by year
    yearData.sort((a, b) => a.year - b.year)

    return yearData
  }
}
