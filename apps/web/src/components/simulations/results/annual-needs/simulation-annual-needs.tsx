import { AccommodationContructionEvolutionChart } from '~/components/charts/accommodation-construction-evolution-chart'
import { ChartDownloadWrapper } from '~/components/charts/chart-download-wrapper'
import { SimulationAnnualsNeedsDropdownSummary } from '~/components/simulations/results/annual-needs/simulation-annual-needs-dropdown-summary'
import { tutorialAnchor } from '~/components/simulations/tutorial/tutorial-content'
import { TFlowRequirementChartData, TSitadelData } from '~/schemas/results'
import { isPeakAtBaseYear } from '~/utils/projection'

type SimulationAnnualsNeedsSummaryProps = {
  sitadelResults: TSitadelData
  newConstructionsResults: TFlowRequirementChartData
  horizon: number
  hasSurplusHousing: boolean
  epciName: string
  peakYear?: number
  millesime: string
}

export const SimulationAnnualsNeedsSummary = ({
  sitadelResults,
  newConstructionsResults,
  horizon,
  hasSurplusHousing,
  epciName,
  peakYear,
  millesime,
}: SimulationAnnualsNeedsSummaryProps) => {
  if (isPeakAtBaseYear(peakYear, millesime)) {
    return null
  }
  return (
    <div className="fr-background-default--grey shadow" {...tutorialAnchor('results-annual-needs')}>
      <div className="fr-py-4w fr-px-2w fr-py-md-8w fr-px-md-5w" {...(hasSurplusHousing ? tutorialAnchor('results-surplus-housing') : {})}>
        <ChartDownloadWrapper fileName="besoins-annualises">
          <AccommodationContructionEvolutionChart
            sitadelResults={sitadelResults}
            newConstructionsResults={newConstructionsResults}
            horizon={horizon}
            epciName={epciName}
          />
        </ChartDownloadWrapper>
      </div>
      <SimulationAnnualsNeedsDropdownSummary horizon={horizon} hasSurplusHousing={hasSurplusHousing} />
    </div>
  )
}
