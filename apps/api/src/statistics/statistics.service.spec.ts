import { PrismaService } from '~/db/prisma.service'
import { Prisma } from '~/generated/prisma/client'
import { StatisticsService } from './statistics.service'

describe('StatisticsService.getPilotageData — portée régionale', () => {
  const queries: string[] = []

  const service = new StatisticsService({
    $queryRaw: jest.fn((strings: TemplateStringsArray, ...values: unknown[]) => {
      const text = Prisma.sql(strings, ...values).text
      queries.push(text)
      if (text.includes('AS department')) {
        return Promise.resolve([
          { department: 'Doubs', region: 'Bourgogne-Franche-Comté' },
          { department: 'Gironde', region: 'Nouvelle-Aquitaine' },
        ])
      }
      if (text.includes('SELECT DISTINCT COALESCE(e.region_name, e.region) AS region')) {
        return Promise.resolve([{ region: 'Bourgogne-Franche-Comté' }, { region: 'Nouvelle-Aquitaine' }])
      }
      return Promise.resolve([])
    }),
  } as unknown as PrismaService)

  beforeEach(() => {
    queries.length = 0
  })

  it('should limit the region and department lists to the region of a DREAL account', async () => {
    const data = await service.getPilotageData('Bourgogne-Franche-Comté', undefined, { restrictToRegion: true })

    expect(data.regions).toEqual(['Bourgogne-Franche-Comté'])
    expect(data.departments).toEqual([{ name: 'Doubs', region: 'Bourgogne-Franche-Comté' }])
  })

  it('should keep the full lists for an admin filtering by region', async () => {
    const data = await service.getPilotageData('Bourgogne-Franche-Comté')

    expect(data.regions).toHaveLength(2)
  })

  it('should apply the region filter to the scenario and export totals', async () => {
    await service.getPilotageData('Bourgogne-Franche-Comté')

    const totals = queries.filter(
      (text) => text.includes('COUNT(DISTINCT s.id)::int AS count') || text.includes('COUNT(ex.id)::int AS count'),
    )
    expect(totals).toHaveLength(2)
    for (const text of totals) expect(text).toContain('FROM epci_scenarios es INNER JOIN epcis e')
  })

  it('should leave the nationwide totals unfiltered', async () => {
    await service.getPilotageData()

    const totals = queries.filter((text) => text.includes('COUNT(DISTINCT s.id)::int AS count'))
    expect(totals[0]).not.toContain('FROM epci_scenarios es INNER JOIN epcis e')
  })
})
