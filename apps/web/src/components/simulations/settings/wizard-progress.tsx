'use client'

import { usePathname } from 'next/navigation'
import { parseAsArrayOf, parseAsString, useQueryStates } from 'nuqs'
import { createContext, FC, ReactNode, useState } from 'react'
import { getCurrentStepIndex } from './wizard-steps'

/** Rang de l'étape la plus avancée atteinte dans le parcours de création ; `null` hors de ce parcours. */
export const WizardProgressContext = createContext<number | null>(null)

/**
 * Retient l'étape la plus avancée atteinte pendant la création.
 *
 * Revenir sur une étape précédente ne défait pas les hypothèses déjà renseignées : les taux restent
 * dans le contexte du layout et entrent toujours dans le calcul. La colonne « Votre scénario » doit
 * donc continuer de les montrer, ce que la seule position dans l'URL ne permet pas.
 *
 * La progression repart de l'étape en cours quand le territoire ou le millésime change : les taux
 * sont alors rechargés à leurs valeurs par défaut, plus rien n'a été renseigné pour eux.
 */
export const WizardProgressProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const pathname = usePathname()
  const [{ epcis, millesime }] = useQueryStates({
    epcis: parseAsArrayOf(parseAsString).withDefault([]),
    millesime: parseAsString,
  })
  const territoryKey = `${[...epcis].sort().join(',')}|${millesime ?? ''}`
  const currentIndex = getCurrentStepIndex(pathname)

  const [progress, setProgress] = useState({ furthestIndex: currentIndex, territoryKey })
  const furthestIndex = progress.territoryKey === territoryKey ? Math.max(progress.furthestIndex, currentIndex) : currentIndex

  // Mise à jour pendant le rendu plutôt que dans un effet : la colonne ne passe jamais par un état
  // intermédiaire où les lignes déjà paramétrées disparaîtraient le temps d'un rendu.
  if (progress.territoryKey !== territoryKey || progress.furthestIndex !== furthestIndex) {
    setProgress({ furthestIndex, territoryKey })
  }

  return <WizardProgressContext.Provider value={furthestIndex}>{children}</WizardProgressContext.Provider>
}
