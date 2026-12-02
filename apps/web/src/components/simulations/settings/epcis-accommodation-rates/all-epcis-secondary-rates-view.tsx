'use client'

import { FC } from 'react'
import { useEpcisRates } from '~/app/(authenticated)/simulation/(creation)/(rates-provider)/rates-provider'
import { CreateAllSecondaryAccommodationRateInput } from '~/components/simulations/settings/create-all-secondary-accommodation-rate-input'
import { PeakYearHorizonAlert } from '~/components/simulations/settings/peak-year-horizon-alert'
import { ChoiceHelpButton } from '~/components/simulations/tutorial/tutorial-button'
import { tutorialAnchor } from '~/components/simulations/tutorial/tutorial-content'
import { useCreationPeakYears } from '~/hooks/use-simulation-peak-years'
import { AggregatedSecondaryParcsComparisonChart } from './aggregated-secondary-parc-comparison-chart'

interface AllEpcisSecondaryRatesViewProps {
  epcis: Array<{ code: string; name: string }>
}

export const AllEpcisSecondaryRatesView: FC<AllEpcisSecondaryRatesViewProps> = ({ epcis }) => {
  const { defaultRates } = useEpcisRates()
  const { minPeakYear, projection, millesime: millesimeNum } = useCreationPeakYears()

  const isPeakBeforeProjection = minPeakYear !== null && projection !== null && minPeakYear < projection
  const isLockedByMillesime = isPeakBeforeProjection && millesimeNum !== null && minPeakYear <= millesimeNum
  const targetYear = isPeakBeforeProjection ? minPeakYear : projection

  // Calculate weighted average secondary accommodation rate across all EPCIs
  const epciIds = Object.keys(defaultRates)
  const totalParc = epciIds.reduce((sum, epciId) => sum + (defaultRates[epciId].parctot || 0), 0)
  const averageTxRS =
    totalParc > 0
      ? epciIds.reduce((sum, epciId) => sum + defaultRates[epciId].txRS * (defaultRates[epciId].parctot || 0), 0) / totalParc
      : 0

  return (
    <div className="fr-p-4w shadow">
      <div className="fr-flex fr-direction-column fr-flex-gap-4v fr-justify-content-space-between">
        <ChoiceHelpButton />
        <PeakYearHorizonAlert peakYear={minPeakYear} projection={projection} millesime={millesimeNum} />
        {!isLockedByMillesime && (
          <>
            <p className="fr-mb-0">
              Le taux de <strong>résidences secondaires</strong> moyen observé sur l&apos;ensemble du territoire s&apos;élève à{' '}
              <strong>{(averageTxRS * 100).toFixed(2).replace('.', ',')} %</strong>.
            </p>
            {/* Même ancre que la vue par EPCI : sans elle, « Comment faire mon choix ? » n'avait rien à montrer. */}
            <div
              className="fr-flex fr-direction-column fr-flex-gap-6v fr-justify-content-space-between"
              {...tutorialAnchor('secondary-rate')}
            >
              <CreateAllSecondaryAccommodationRateInput epcis={epcis} />
              <AggregatedSecondaryParcsComparisonChart targetYear={targetYear} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
