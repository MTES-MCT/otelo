'use client'

import Input from '@codegouvfr/react-dsfr/Input'
import { TAccommodationRates } from '@otelo/shared'
import { parseAsString, useQueryState } from 'nuqs'
import { FC, useState } from 'react'
import { useEpcisRates } from '~/app/(authenticated)/simulation/(creation)/(rates-provider)/rates-provider'
import { DISAPPEARANCE_DEFINITION, RESTRUCTURATION_DEFINITION } from '~/components/simulations/tutorial/definitions'
import { tutorialAnchor } from '~/components/simulations/tutorial/tutorial-content'
import { DefinitionTooltip } from '~/components/ui/definition-tooltip'
import { ReadingKey } from '~/components/ui/reading-key'
import { useAccommodationRatesByEpci } from '~/hooks/use-accommodation-rate-epci'

export const CreateAllRestructurationDisparitionRatesInput: FC = () => {
  const [millesime] = useQueryState('millesime', parseAsString)
  const { rates, defaultRates, updateAllRates } = useEpcisRates()
  const epciIds = Object.keys(rates)
  const { data: accommodationRates } = useAccommodationRatesByEpci(epciIds, millesime ?? undefined)

  // Calculate average rates across all EPCIs
  const averageRestructuringRate =
    epciIds.length > 0 ? epciIds.reduce((sum, epciId) => sum + (defaultRates[epciId]?.restructuringRate || 0), 0) / epciIds.length : 0

  const averageDisappearanceRate =
    epciIds.length > 0 ? epciIds.reduce((sum, epciId) => sum + (defaultRates[epciId]?.disappearanceRate || 0), 0) / epciIds.length : 0

  const totalUrbanRenewal =
    epciIds.length > 0 ? epciIds.reduce((sum, epciId) => sum + (accommodationRates?.[epciId]?.urbanRenewal || 0), 0) : 0

  const [restructuringRateInput, setRestructuringRateInput] = useState(`${(averageRestructuringRate * 100).toFixed(2)}`)
  const [disappearanceRateInput, setDisappearanceRateInput] = useState(`${(averageDisappearanceRate * 100).toFixed(2)}`)

  const applyRatesToAllEpcis = (rateKey: 'restructuringRate' | 'disappearanceRate', rate: number) => {
    const newRatesPerEpci: Record<string, Partial<TAccommodationRates>> = {}
    epciIds.forEach((epciId) => {
      newRatesPerEpci[epciId] = { [rateKey]: rate }
    })
    updateAllRates(newRatesPerEpci)
  }

  const handleRestructuringRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = Number(e.target.value.replace(',', '.'))
    setRestructuringRateInput(e.target.value)

    if (value > 100) {
      value = 100
      setRestructuringRateInput('100')
    } else if (value < 0) {
      value = 0
      setRestructuringRateInput('0')
    }

    applyRatesToAllEpcis('restructuringRate', value / 100)
  }

  const handleDisappearanceRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = Number(e.target.value.replace(',', '.'))
    setDisappearanceRateInput(e.target.value)

    if (value > 100) {
      value = 100
      setDisappearanceRateInput('100')
    } else if (value < 0) {
      value = 0
      setDisappearanceRateInput('0')
    }

    applyRatesToAllEpcis('disappearanceRate', value / 100)
  }

  // Get current rates from state
  const currentRestructuringRate = Number(restructuringRateInput.replace(',', '.')) / 100
  const currentDisappearanceRate = Number(disappearanceRateInput.replace(',', '.')) / 100
  const urbanRenewalAccommodationsTotal = Math.round(Math.abs(currentDisappearanceRate - currentRestructuringRate) * totalUrbanRenewal)

  return (
    <div className="fr-flex fr-direction-column">
      <div className="fr-flex fr-flex-gap-4v">
        <div className="fr-flex fr-direction-column fr-width-full">
          <Input
            className="fr-width-full"
            iconId="ri-percent-line"
            label={
              <>
                <span className="fr-text--medium">Taux annuel de restructuration</span>{' '}
                <DefinitionTooltip definition={RESTRUCTURATION_DEFINITION} />
              </>
            }
            nativeInputProps={{
              type: 'text',
              value: restructuringRateInput,
              onChange: handleRestructuringRateChange,
            }}
          />
        </div>

        <div className="fr-flex fr-direction-column fr-width-full">
          <Input
            className="fr-width-full"
            iconId="ri-percent-line"
            label={
              <>
                <span className="fr-text--medium">Taux annuel de disparition</span>{' '}
                <DefinitionTooltip definition={DISAPPEARANCE_DEFINITION} />
              </>
            }
            nativeInputProps={{
              type: 'text',
              value: disappearanceRateInput,
              onChange: handleDisappearanceRateChange,
            }}
          />
        </div>
      </div>
      {/* La clé de lecture (un CallOut du DSFR) n'accepte pas d'attribut arbitraire : l'ancre passe par un wrapper. */}
      <div {...tutorialAnchor('renewal-reading-key')}>
        <ReadingKey className="fr-mt-2w">
          <>
            <span>
              Le rythme de renouvellement urbain impliquerait une{' '}
              <strong>{currentRestructuringRate > currentDisappearanceRate ? 'diminution' : 'hausse'}</strong> du besoin en logements
              supplémentaires à hauteur de <strong>{urbanRenewalAccommodationsTotal}</strong> logements par an.
            </span>
          </>
        </ReadingKey>
      </div>
    </div>
  )
}
