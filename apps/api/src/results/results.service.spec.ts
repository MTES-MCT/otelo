import { createMock, DeepMocked } from '@golevelup/ts-jest'
import { Test, TestingModule } from '@nestjs/testing'
import { NeedsCalculationService } from '~/calculation/needs-calculation/needs-calculation.service'
import { PrismaService } from '~/db/prisma.service'
import { TResults } from '~/schemas/results/results'
import { TSimulationWithEpciAndScenario } from '~/schemas/simulations/simulation'
import { SimulationsService } from '~/simulations/simulations.service'
import { ResultsService } from './results.service'

describe('ResultsService', () => {
  let service: ResultsService
  let prisma: DeepMocked<PrismaService>
  let simulationsService: DeepMocked<SimulationsService>
  let needsCalculationService: DeepMocked<NeedsCalculationService>

  beforeEach(async () => {
    prisma = createMock<PrismaService>()
    simulationsService = createMock<SimulationsService>()
    needsCalculationService = createMock<NeedsCalculationService>()

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResultsService,
        { provide: SimulationsService, useValue: simulationsService },
        { provide: NeedsCalculationService, useValue: needsCalculationService },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile()

    service = module.get<ResultsService>(ResultsService)
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
  })

  describe('getGroupedResults', () => {
    const simulation = { id: 'sim-1', epcis: [{ code: '200000001' }] } as unknown as TSimulationWithEpciAndScenario
    const results = { epcisTotals: [] } as unknown as TResults

    beforeEach(() => {
      prisma.simulation.findUniqueOrThrow.mockResolvedValue({ epciGroupId: null } as never)
      simulationsService.getMany.mockResolvedValue([simulation])
      needsCalculationService.calculate.mockResolvedValue(results)
      jest.spyOn(service, 'upsertSimulationResults').mockResolvedValue()
      jest.spyOn(service, 'insertResultsHistory').mockResolvedValue()
    })

    it('should persist the results by default', async () => {
      await service.getGroupedResults('sim-1')

      expect(service.upsertSimulationResults).toHaveBeenCalledWith('sim-1', results)
      expect(service.insertResultsHistory).toHaveBeenCalled()
    })

    it('should only calculate when asked not to persist', async () => {
      const grouped = await service.getGroupedResults('sim-1', { persist: false })

      expect(grouped.simulations['sim-1'].results).toBe(results)
      expect(service.upsertSimulationResults).not.toHaveBeenCalled()
      expect(service.insertResultsHistory).not.toHaveBeenCalled()
    })
  })

  describe('insertResultsHistory', () => {
    const results = { total: 10, epcisTotals: [{ epciCode: 'a', totalFlux: 4, totalStock: 6 }] } as unknown as TResults

    it('should refresh the last entry when the stored results only differ by key order', async () => {
      // Ordre de clés rendu par la colonne jsonb, différent de celui de l'objet calculé.
      const storedJson = { epcisTotals: [{ totalFlux: 4, epciCode: 'a', totalStock: 6 }], total: 10 }
      prisma.simulationResultsHistory.findFirst.mockResolvedValue({ id: 'h-1', resultsJson: storedJson } as never)

      await service.insertResultsHistory('sim-1', results)

      expect(prisma.simulationResultsHistory.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'h-1' } }))
      expect(prisma.simulationResultsHistory.create).not.toHaveBeenCalled()
    })

    it('should create a new entry when the results changed', async () => {
      prisma.simulationResultsHistory.findFirst.mockResolvedValue({ id: 'h-1', resultsJson: { total: 9, epcisTotals: [] } } as never)

      await service.insertResultsHistory('sim-1', results)

      expect(prisma.simulationResultsHistory.create).toHaveBeenCalled()
      expect(prisma.simulationResultsHistory.update).not.toHaveBeenCalled()
    })
  })
})
