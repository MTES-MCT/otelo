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
})
