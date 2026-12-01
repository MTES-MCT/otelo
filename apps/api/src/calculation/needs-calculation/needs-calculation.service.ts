import { Injectable } from '@nestjs/common'
import { TFlowRequirementChartData } from '@otelo/shared'
import { FlowRequirementService } from '~/calculation/needs-calculation/besoins-flux/flow-requirement.service'
import { calculationContextFor, runWithCalculationContext } from '~/calculation/needs-calculation/calculation-context'
import { SitadelService } from '~/calculation/needs-calculation/sitadel/sitadel.service'
import { TResults } from '~/schemas/results/results'
import { TSimulationWithEpciAndScenario } from '~/schemas/simulations/simulation'
import { StockRequirementsService } from '~/stock-requirements/stock-requirements.service'

@Injectable()
export class NeedsCalculationService {
  constructor(
    private readonly flowRequirementService: FlowRequirementService,
    private readonly stockRequirementsService: StockRequirementsService,
    private readonly sitadelService: SitadelService,
  ) {}

  /**
   * Calcule les besoins d'une simulation.
   *
   * Le millésime, l'année de base et le coefficient viennent du scénario de la simulation, et de
   * lui seul : ni la route HTTP, ni un autre calcul mené dans la même requête n'interviennent.
   */
  calculate(simulation: TSimulationWithEpciAndScenario): Promise<TResults> {
    return runWithCalculationContext(calculationContextFor(simulation.scenario), () => this.compute(simulation))
  }

  private async compute(simulation: TSimulationWithEpciAndScenario): Promise<TResults> {
    const stockRequirementsNeeds = await this.stockRequirementsService.calculateStock(simulation)
    const flowRequirement = await this.flowRequirementService.calculate(simulation, stockRequirementsNeeds)
    const { noAccomodation, hosted, financialInadequation, physicalInadequation, badQuality } = stockRequirementsNeeds
    const sitadel = await this.sitadelService.calculate(simulation)
    let total = 0
    let totalStock = 0
    let totalFlux = 0
    let vacantAccomodation = 0
    let secondaryAccommodation = 0
    const epcisTotals = simulation.epcis.map((epci) => {
      const epciFlowRequirement = flowRequirement.epcis.find((e) => e.code === epci.code) as TFlowRequirementChartData

      const epciTotalFlux =
        epciFlowRequirement.totals.demographicEvolution +
        epciFlowRequirement.totals.renewalNeeds +
        epciFlowRequirement.totals.secondaryResidenceAccomodationEvolution +
        epciFlowRequirement.totals.longTermVacantAccomodation +
        epciFlowRequirement.totals.shortTermVacantAccomodation

      const peakYear = epciFlowRequirement.data.peakYear

      const epciTotalStock = this.stockRequirementsService.calculateProrataStockByEpci(
        simulation,
        epci.code,
        stockRequirementsNeeds,
        peakYear,
      )

      const simulationMillesime = Number(simulation.scenario.millesime)
      const epciConstructionsNeuves = epciTotalFlux + epciTotalStock.prePeakTotal

      if (epciConstructionsNeuves > 0) {
        total += epciConstructionsNeuves
        totalFlux += epciTotalFlux
      }

      // Stock (mal-logement) is always accumulated regardless of construction needs
      totalStock += peakYear && peakYear > simulationMillesime ? epciTotalStock.prePeakTotal : epciTotalStock.total

      // Volumes libérés par le parc : chaque terme se juge sur son propre signe, et par EPCI — un
      // territoire peut voir sa vacance augmenter ici et se résorber là.
      const epciVacantAccomodation = Math.min(0, epciFlowRequirement.totals.longTermVacantAccomodation)

      const epciSecondaryAccommodation = Math.min(0, epciFlowRequirement.totals.secondaryResidenceAccomodationEvolution)

      if (epciConstructionsNeuves > 0) {
        vacantAccomodation += epciVacantAccomodation
        secondaryAccommodation += epciSecondaryAccommodation
      }

      return {
        epciCode: epci.code,
        total: epciTotalFlux + epciTotalStock.prePeakTotal,
        prepeakTotalStock: epciTotalStock.prePeakTotal,
        postpeakTotalStock: epciTotalStock.postPeakTotal,
        totalFlux: epciTotalFlux,
        totalStock: epciTotalStock.total,
        vacantAccomodation: epciVacantAccomodation,
        secondaryAccommodation: epciSecondaryAccommodation,
      }
    })

    return {
      badQuality,
      flowRequirement,
      epcisTotals,
      financialInadequation,
      hosted,
      noAccomodation,
      physicalInadequation,
      sitadel,
      total,
      totalFlux,
      totalStock,
      vacantAccomodation,
      secondaryAccommodation,
    }
  }
}
