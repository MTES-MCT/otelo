import { createMock, type DeepMocked } from '@golevelup/ts-jest'
import { Test, TestingModule } from '@nestjs/testing'
import { AccommodationRatesService } from '~/accommodation-rates/accommodation-rates.service'
import { PrismaService } from '~/db/prisma.service'
import { EpciGroupsService } from '~/epci-groups/epci-groups.service'
import { Role } from '~/generated/prisma/enums'
import { ScenariosService } from '~/scenarios/scenarios.service'
import { TInitSimulation } from '~/schemas/simulations/create-simulation'
import { TCloneSimulationDto } from '~/schemas/simulations/simulation'
import { SimulationChangesService } from './simulation-changes.service'
import { SimulationsService } from './simulations.service'

describe('SimulationsService', () => {
  let service: SimulationsService
  let mockPrismaService: DeepMocked<PrismaService>
  let mockScenariosService: DeepMocked<ScenariosService>
  let mockEpciGroupsService: DeepMocked<EpciGroupsService>
  let mockAccommodationRatesService: DeepMocked<AccommodationRatesService>
  let mockSimulationChangesService: DeepMocked<SimulationChangesService>

  beforeEach(async () => {
    mockPrismaService = createMock<PrismaService>()
    mockScenariosService = createMock<ScenariosService>()
    mockEpciGroupsService = createMock<EpciGroupsService>()
    mockAccommodationRatesService = createMock<AccommodationRatesService>()
    mockSimulationChangesService = createMock<SimulationChangesService>()
    mockPrismaService.$transaction = jest.fn((callback: (tx: PrismaService) => unknown) => callback(mockPrismaService)) as never

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SimulationsService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: ScenariosService, useValue: mockScenariosService },
        { provide: EpciGroupsService, useValue: mockEpciGroupsService },
        { provide: AccommodationRatesService, useValue: mockAccommodationRatesService },
        { provide: SimulationChangesService, useValue: mockSimulationChangesService },
      ],
    }).compile()

    service = module.get<SimulationsService>(SimulationsService)
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
  })

  describe('clone', () => {
    const userId = 'user-123'
    const originalId = 'simulation-456'
    const cloneData: TCloneSimulationDto = { name: 'Cloned Simulation' }

    const mockOriginalSimulation = {
      id: originalId,
      name: 'Original Simulation',
      userId,
      createdAt: new Date('2023-01-01'),
      updatedAt: new Date('2023-01-01'),
      scenario: {
        id: 'scenario-789',
        b2_scenario: 'scenario_central',
        projection: 2030,
        b1_horizon_resorption: 10,
        b11_part_etablissement: 0.5,
        millesime: '2022',
        demographicEvolutionOmphaleCustom: [],
        epciScenarios: [
          {
            epciCode: 'EPCI001',
            b2_tx_rs: 0.15,
            b2_tx_vacance: 0.08,
            b2_tx_vacance_longue: 0.06,
            b2_tx_vacance_courte: 0.02,
            b2_tx_disparition: 0.02,
            b2_tx_restructuration: 0.01,
            baseEpci: true,
          },
          {
            epciCode: 'EPCI002',
            b2_tx_rs: 0.12,
            b2_tx_vacance: 0.06,
            b2_tx_vacance_longue: 0.04,
            b2_tx_vacance_courte: 0.02,
            b2_tx_disparition: 0.015,
            b2_tx_restructuration: 0.008,
            baseEpci: false,
          },
        ],
      },
      epcis: [{ code: 'EPCI001' }, { code: 'EPCI002' }],
    }

    const mockClonedScenario = {
      id: 'cloned-scenario-999',
      b2_scenario: 'scenario_central',
      projection: 2030,
    }

    const mockClonedSimulation = {
      id: 'cloned-simulation-888',
      name: cloneData.name,
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    beforeEach(() => {
      jest.clearAllMocks()
    })

    it('should successfully clone a simulation with all scenario data', async () => {
      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockResolvedValue(mockOriginalSimulation)
      mockScenariosService.create = jest.fn().mockResolvedValue(mockClonedScenario)
      mockPrismaService.simulation.create = jest.fn().mockResolvedValue(mockClonedSimulation)

      const result = await service.clone(userId, originalId, cloneData)

      expect(result).toEqual(mockClonedSimulation)
      expect(mockScenariosService.create).toHaveBeenCalledWith(
        userId,
        expect.objectContaining({
          b2_scenario: mockOriginalSimulation.scenario.b2_scenario,
          projection: mockOriginalSimulation.scenario.projection,
          b1_horizon_resorption: mockOriginalSimulation.scenario.b1_horizon_resorption,
          epcis: expect.any(Object),
        }),
        mockOriginalSimulation.scenario.millesime,
        mockPrismaService,
      )
      expect(mockPrismaService.simulation.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: cloneData.name,
            scenario: { connect: { id: mockClonedScenario.id } },
            user: { connect: { id: userId } },
            epcis: expect.objectContaining({
              connect: expect.arrayContaining([{ code: 'EPCI001' }, { code: 'EPCI002' }]),
            }),
          }),
        }),
      )
    })

    it('should copy the imported demographic projections onto the cloned scenario', async () => {
      const customData = [{ year: 2030, value: 1200 }]
      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockResolvedValue({
        ...mockOriginalSimulation,
        scenario: {
          ...mockOriginalSimulation.scenario,
          demographicEvolutionOmphaleCustom: [
            { id: 'custom-1', epciCode: 'EPCI001', data: customData, scenarioId: 'scenario-789', userId },
          ],
        },
      })
      mockScenariosService.create = jest.fn().mockResolvedValue(mockClonedScenario)
      mockPrismaService.simulation.create = jest.fn().mockResolvedValue(mockClonedSimulation)

      await service.clone(userId, originalId, cloneData)

      expect(mockScenariosService.create).toHaveBeenCalledWith(
        userId,
        expect.not.objectContaining({ demographicEvolutionOmphaleCustom: expect.anything() }),
        mockOriginalSimulation.scenario.millesime,
        mockPrismaService,
      )
      expect(mockPrismaService.demographicEvolutionOmphaleCustom.createMany).toHaveBeenCalledWith({
        data: [{ data: customData, epciCode: 'EPCI001', scenarioId: mockClonedScenario.id, userId }],
      })
    })

    it('should throw error when original simulation is not found', async () => {
      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockRejectedValue(new Error('Simulation not found'))

      await expect(service.clone(userId, 'non-existent-id', cloneData)).rejects.toThrow('Simulation not found')
    })

    it('should handle simulation with no EPCI scenarios', async () => {
      const simulationWithoutEpciScenarios = {
        ...mockOriginalSimulation,
        scenario: {
          ...mockOriginalSimulation.scenario,
          epciScenarios: [],
        },
      }

      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockResolvedValue(simulationWithoutEpciScenarios)
      mockScenariosService.create = jest.fn().mockResolvedValue(mockClonedScenario)
      mockPrismaService.simulation.create = jest.fn().mockResolvedValue(mockClonedSimulation)

      const result = await service.clone(userId, originalId, cloneData)

      expect(result).toEqual(mockClonedSimulation)
      expect(mockScenariosService.create).toHaveBeenCalledWith(
        userId,
        expect.objectContaining({
          epcis: {},
        }),
        mockOriginalSimulation.scenario.millesime,
        mockPrismaService,
      )
    })

    it('should handle scenario creation failure', async () => {
      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockResolvedValue(mockOriginalSimulation)
      mockScenariosService.create = jest.fn().mockRejectedValue(new Error('Scenario creation failed'))

      await expect(service.clone(userId, originalId, cloneData)).rejects.toThrow('Scenario creation failed')
    })
  })

  describe('actualize', () => {
    const userId = 'user-123'
    const rates = {
      txRs: 0.1,
      vacancyRate: 0.08,
      longTermVacancyRate: 0.05,
      shortTermVacancyRate: 0.03,
      restructuringRate: 0.01,
      disappearanceRate: 0.02,
    }
    const original = {
      id: 'sim-1',
      name: 'Scénario',
      epciGroupId: null,
      epcis: [{ code: 'EPCI001' }],
      scenario: {
        id: 'scenario-1',
        millesime: '2021',
        demographicEvolutionOmphaleCustom: [],
        epciScenarios: [
          {
            epciCode: 'EPCI001',
            b2_tx_rs: 0.1,
            b2_tx_vacance: 0.08,
            b2_tx_vacance_longue: 0.05,
            b2_tx_vacance_courte: 0.03,
            b2_tx_disparition: 0.02,
            b2_tx_restructuration: 0.01,
            baseEpci: true,
          },
        ],
      },
    }

    beforeEach(() => {
      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockResolvedValue(original)
      mockAccommodationRatesService.getAccommodationRates.mockResolvedValue({ EPCI001: rates } as never)
      mockScenariosService.create = jest.fn().mockResolvedValue({ id: 'scenario-2' })
      mockPrismaService.simulation.create = jest
        .fn()
        .mockResolvedValue({ id: 'sim-2', name: 'Scénario (millésime 2022)', scenarioId: 'scenario-2' })
    })

    it('should create the clone directly on the target millesime, inside the transaction', async () => {
      await service.actualize(userId, 'sim-1', '2022')

      expect(mockScenariosService.create).toHaveBeenCalledWith(userId, expect.any(Object), '2022', mockPrismaService)
      expect(mockPrismaService.ePCIScenario.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { scenarioId: 'scenario-2', epciCode: 'EPCI001' } }),
      )
    })

    it('should not record any change when the transaction fails', async () => {
      mockPrismaService.ePCIScenario.updateMany = jest.fn().mockRejectedValue(new Error('timeout'))

      await expect(service.actualize(userId, 'sim-1', '2022')).rejects.toThrow('timeout')

      expect(mockSimulationChangesService.record).not.toHaveBeenCalled()
    })
  })

  describe('create', () => {
    const userId = 'user-1'

    const buildInitSimulation = (overrides: Partial<TInitSimulation>): TInitSimulation =>
      ({
        name: 'Scénario',
        epci: [{ code: '200040392' }],
        scenario: {},
        ...overrides,
      }) as TInitSimulation

    beforeEach(() => {
      jest.clearAllMocks()
      mockScenariosService.create = jest.fn().mockResolvedValue({ id: 'scenario-1' })
      mockPrismaService.simulation.create = jest.fn().mockResolvedValue({ id: 'simulation-1' })
      // Par défaut aucun homonyme : les tests qui en veulent un le déclarent explicitement.
      mockEpciGroupsService.findByName = jest.fn().mockResolvedValue(null)
    })

    it('should refuse a territory in Île-de-France to a non-admin user', async () => {
      await expect(service.create(userId, buildInitSimulation({ epci: [{ code: '200054781' }] }), Role.USER)).rejects.toThrow(
        'Otelo ne permet pas de réaliser de scénario en Île-de-France.',
      )
      expect(mockScenariosService.create).not.toHaveBeenCalled()
      expect(mockPrismaService.simulation.create).not.toHaveBeenCalled()
    })

    it('should allow a territory in Île-de-France to an admin', async () => {
      await service.create(userId, buildInitSimulation({ epci: [{ code: '200054781' }] }), Role.ADMIN)

      expect(mockPrismaService.simulation.create).toHaveBeenCalled()
    })

    it('should forward the planning document when creating a new group', async () => {
      mockEpciGroupsService.create = jest.fn().mockResolvedValue({ id: 'group-1' })

      await service.create(
        userId,
        buildInitSimulation({
          epciGroupName: 'SCoT du Grand Périgueux',
          worksOnPlanningDocument: true,
          planningDocumentType: 'SCOT',
          planningDocumentName: null,
        }),
      )

      expect(mockEpciGroupsService.create).toHaveBeenCalledWith(
        userId,
        {
          name: 'SCoT du Grand Périgueux',
          epciCodes: ['200040392'],
          worksOnPlanningDocument: true,
          planningDocumentType: 'SCOT',
          planningDocumentName: null,
        },
        mockPrismaService,
      )
    })

    it('should mark an existing group with the document the user declared', async () => {
      mockEpciGroupsService.hasUserAccessTo = jest.fn().mockResolvedValue(true)

      await service.create(
        userId,
        buildInitSimulation({
          epciGroupId: 'group-1',
          worksOnPlanningDocument: true,
          planningDocumentType: 'PLH_PLUI',
          planningDocumentName: 'PLUiH — CA Seine-Eure',
        }),
      )

      expect(mockEpciGroupsService.markWorksOnPlanningDocument).toHaveBeenCalledWith(
        'group-1',
        userId,
        {
          planningDocumentType: 'PLH_PLUI',
          planningDocumentName: 'PLUiH — CA Seine-Eure',
        },
        mockPrismaService,
      )
    })

    it.each([[false], [null], [undefined]])('should not downgrade an existing group when the answer is %s', async (answer) => {
      mockEpciGroupsService.hasUserAccessTo = jest.fn().mockResolvedValue(true)

      await service.create(userId, buildInitSimulation({ epciGroupId: 'group-1', worksOnPlanningDocument: answer }))

      expect(mockEpciGroupsService.markWorksOnPlanningDocument).not.toHaveBeenCalled()
    })

    it('should attach the simulation to the group already carrying that name instead of creating a twin', async () => {
      mockEpciGroupsService.findByName = jest.fn().mockResolvedValue({ id: 'group-1' })

      await service.create(userId, buildInitSimulation({ epciGroupName: 'SCoT du Grand Périgueux' }))

      expect(mockEpciGroupsService.findByName).toHaveBeenCalledWith(userId, 'SCoT du Grand Périgueux')
      expect(mockEpciGroupsService.create).not.toHaveBeenCalled()
      expect(mockPrismaService.simulation.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ epciGroup: { connect: { id: 'group-1' } } }) }),
      )
    })

    it('should mark the group found by name with the document the user declared', async () => {
      mockEpciGroupsService.findByName = jest.fn().mockResolvedValue({ id: 'group-1' })

      await service.create(
        userId,
        buildInitSimulation({
          epciGroupName: 'SCoT du Grand Périgueux',
          worksOnPlanningDocument: true,
          planningDocumentType: 'SCOT',
          planningDocumentName: null,
        }),
      )

      expect(mockEpciGroupsService.markWorksOnPlanningDocument).toHaveBeenCalledWith(
        'group-1',
        userId,
        {
          planningDocumentType: 'SCOT',
          planningDocumentName: null,
        },
        mockPrismaService,
      )
    })

    it('should not look up a name when the group is explicitly designated', async () => {
      mockEpciGroupsService.hasUserAccessTo = jest.fn().mockResolvedValue(true)
      mockEpciGroupsService.findByName = jest.fn()

      await service.create(userId, buildInitSimulation({ epciGroupId: 'group-1', epciGroupName: 'SCoT du Grand Périgueux' }))

      expect(mockEpciGroupsService.findByName).not.toHaveBeenCalled()
      expect(mockEpciGroupsService.create).not.toHaveBeenCalled()
    })
  })

  describe('hasUserAccessTo', () => {
    it('should return true when a simulation is found', async () => {
      mockPrismaService.simulation.findFirst = jest.fn().mockResolvedValue({ id: 'simulation-1' })
      const result = await service.hasUserAccessTo('simulation-1', 'user-1')
      expect(result).toBe(true)
    })

    it('should return false when no simulation is found', async () => {
      mockPrismaService.simulation.findFirst = jest.fn().mockResolvedValue(null)
      const result = await service.hasUserAccessTo('simulation-1', 'user-1')
      expect(result).toBe(false)
    })

    it('should ignore deleted simulations', async () => {
      mockPrismaService.simulation.findFirst = jest.fn().mockResolvedValue(null)
      await service.hasUserAccessTo('simulation-1', 'user-1')
      expect(mockPrismaService.simulation.findFirst).toHaveBeenCalledWith({
        where: { id: 'simulation-1', userId: 'user-1', deleted: null },
      })
    })
  })

  describe('hasUserAccessToAll', () => {
    it('should not count deleted simulations', async () => {
      mockPrismaService.simulation.count = jest.fn().mockResolvedValue(1)
      const result = await service.hasUserAccessToAll(['simulation-1', 'simulation-supprimee'], 'user-1')
      expect(result).toBe(false)
      expect(mockPrismaService.simulation.count).toHaveBeenCalledWith({
        where: { id: { in: ['simulation-1', 'simulation-supprimee'] }, userId: 'user-1', deleted: null },
      })
    })
  })

  describe('delete', () => {
    beforeEach(() => {
      jest.clearAllMocks()
    })

    it('should soft-delete a simulation without a group', async () => {
      mockPrismaService.simulation.update = jest.fn().mockResolvedValue({ id: 'simulation-1', epciGroupId: null })
      const result = await service.delete('user-1', 'simulation-1')
      expect(result).toEqual({ id: 'simulation-1', epciGroupId: null })
      expect(mockPrismaService.simulation.update).toHaveBeenCalledWith({
        where: { id: 'simulation-1', userId: 'user-1' },
        data: { deleted: expect.any(Date) },
      })
      expect(mockPrismaService.simulation.count).not.toHaveBeenCalled()
      expect(mockPrismaService.epciGroup.update).not.toHaveBeenCalled()
    })

    it('should soft-delete the group when the last simulation in it is deleted', async () => {
      mockPrismaService.simulation.update = jest.fn().mockResolvedValue({ id: 'simulation-1', epciGroupId: 'group-1' })
      mockPrismaService.simulation.count = jest.fn().mockResolvedValue(0)
      mockPrismaService.epciGroup.update = jest.fn().mockResolvedValue({ id: 'group-1' })

      await service.delete('user-1', 'simulation-1')

      expect(mockPrismaService.simulation.count).toHaveBeenCalledWith({
        where: { epciGroupId: 'group-1', deleted: null },
      })
      expect(mockPrismaService.epciGroup.update).toHaveBeenCalledWith({
        where: { id: 'group-1' },
        data: { deleted: expect.any(Date) },
      })
    })

    it('should not soft-delete the group when other simulations remain', async () => {
      mockPrismaService.simulation.update = jest.fn().mockResolvedValue({ id: 'simulation-1', epciGroupId: 'group-1' })
      mockPrismaService.simulation.count = jest.fn().mockResolvedValue(2)

      await service.delete('user-1', 'simulation-1')

      expect(mockPrismaService.simulation.count).toHaveBeenCalledWith({
        where: { epciGroupId: 'group-1', deleted: null },
      })
      expect(mockPrismaService.epciGroup.update).not.toHaveBeenCalled()
    })
  })

  /** La cible de l'écriture vient de la simulation vérifiée par le guard, jamais du corps. */
  describe('update', () => {
    it('should write to the scenario of the simulation named in the URL', async () => {
      mockPrismaService.simulation.findUniqueOrThrow = jest.fn().mockResolvedValue({ scenarioId: 'scenario-a-moi' })
      const changes = createMock<SimulationChangesService>()
      ;(service as unknown as { simulationChangesService: SimulationChangesService }).simulationChangesService = changes
      ;(changes.getScenarioSnapshot as jest.Mock).mockResolvedValue(null)
      service.get = jest.fn().mockResolvedValue({ id: 'ma-simulation' })

      await service.update('ma-simulation', { projection: 2050 } as never, 'user-1')

      expect(mockPrismaService.simulation.findUniqueOrThrow).toHaveBeenCalledWith({
        where: { id: 'ma-simulation' },
        select: { scenarioId: true },
      })
      expect(mockScenariosService.update).toHaveBeenCalledWith('scenario-a-moi', { projection: 2050 })
    })
  })
})
