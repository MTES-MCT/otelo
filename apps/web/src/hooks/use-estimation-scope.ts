'use client'

import { parseAsString, useQueryStates } from 'nuqs'
import { useCallback } from 'react'

/** Modes de portée de la carte d'estimation. Absent de l'URL = portée par défaut, voir plus bas. */
const EPCI_SCOPE = 'epci'
const ALL_SCOPE = 'all'

/**
 * Portée de la carte d'estimation : l'ensemble du territoire, ou l'EPCI en cours de paramétrage.
 *
 * `estimationScope` ne porte qu'un **mode**, jamais un code : l'EPCI visé est toujours `epciChart`,
 * celui-là même que suivent les onglets de taux et les graphiques démographiques. La carte suit donc
 * le paramétrage sans qu'aucune synchronisation ne soit nécessaire, et choisir un EPCI depuis la
 * carte déplace réciproquement l'onglet.
 *
 * Par défaut, la carte s'ouvre sur l'EPCI de référence — celui que l'utilisateur a recherché à
 * l'étape 1 — puis suit l'EPCI affiché. Sans EPCI de référence (groupe existant), ou sur un
 * périmètre d'un seul EPCI, elle reste sur l'ensemble du territoire. « L'ensemble du territoire »
 * choisi explicitement est donc écrit dans l'URL, pour ne pas retomber sur le défaut.
 */
export const useEstimationScope = (epciCodes: string[], referenceEpciCode?: string | null) => {
  const [{ estimationScope, epciChart }, setQueryStates] = useQueryStates({
    estimationScope: parseAsString,
    epciChart: parseAsString,
  })

  const hasReferenceEpci = epciCodes.length > 1 && !!referenceEpciCode && epciCodes.includes(referenceEpciCode)
  const isEpciScope = estimationScope === EPCI_SCOPE || (estimationScope === null && hasReferenceEpci)

  // `epciChart` peut porter une valeur absente du périmètre (URL héritée, EPCI retiré) : on retombe
  // sur l'EPCI de référence, puis le premier, plutôt que de restreindre l'estimation à un territoire inexistant.
  const focusedEpciCode = epciCodes.find((code) => code === epciChart) ?? (hasReferenceEpci ? referenceEpciCode : epciCodes[0]) ?? null
  const scopedEpciCode = isEpciScope ? focusedEpciCode : null

  const setScope = useCallback(
    (epciCode: string | null) => {
      setQueryStates(epciCode ? { epciChart: epciCode, estimationScope: EPCI_SCOPE } : { estimationScope: ALL_SCOPE })
    },
    [setQueryStates],
  )

  return { scopedEpciCode, setScope }
}
