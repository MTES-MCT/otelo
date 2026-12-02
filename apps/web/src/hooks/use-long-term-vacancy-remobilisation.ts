'use client'

import { parseAsString, useQueryStates } from 'nuqs'
import { useCreationPreviewPayload } from '~/hooks/use-creation-preview-payload'
import { useModifyPreviewPayload } from '~/hooks/use-modify-preview-payload'
import { useSimulationPreview } from '~/hooks/use-simulation-preview'
import { TResults } from '~/schemas/results'

/**
 * Logements vacants de longue durée remobilisés dans un EPCI, ou `null` quand le scénario n'en
 * remobilise pas.
 *
 * Le moteur signe `longTermVacantAccomodation` : négatif, le parc vacant diminue et libère des
 * logements ; positif, il augmente — même avec un taux en baisse, si le parc croît. Seul le premier
 * cas se lit comme une remobilisation, c'est la règle même du terme G de la carte d'estimation.
 *
 * On lit le flux brut de l'EPCI plutôt que `buildEstimationBreakdown` : la carte met à zéro un EPCI
 * écarté du total, alors que la remobilisation induite par son taux, elle, existe bel et bien.
 */
const getRemobilised = (results: TResults | undefined, epciCode: string): number | null => {
  const flow = results?.flowRequirement.epcis.find((epci) => epci.code === epciCode)?.totals.longTermVacantAccomodation
  if (flow === undefined) return null
  const remobilised = Math.round(-flow)
  return remobilised > 0 ? remobilised : null
}

/** Même requête que la colonne « Votre scénario » : elle est déjà en cache sur l'étape de vacance. */
export const useCreationLongTermVacancyRemobilisation = (epciCode: string): number | null => {
  const [{ omphale, population }] = useQueryStates({ omphale: parseAsString, population: parseAsString })
  const { payload, enabled } = useCreationPreviewPayload()
  const { data } = useSimulationPreview(payload, { enabled: enabled && Boolean(population && omphale) })
  return getRemobilised(data, epciCode)
}

export const useModifyLongTermVacancyRemobilisation = (epciCode: string, enabled: boolean): number | null => {
  const payload = useModifyPreviewPayload()
  const { data } = useSimulationPreview(payload, { enabled })
  return getRemobilised(data, epciCode)
}
