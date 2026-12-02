'use client'

import { useParams, usePathname } from 'next/navigation'
import { useContext } from 'react'
import { WizardProgressContext } from './wizard-progress'
import {
  getCurrentStepIndex,
  getFlowFromPathname,
  getStepIndex,
  getStepsForFlow,
  type WizardFlow,
  type WizardStep,
  type WizardStepSlug,
} from './wizard-steps'

type WizardStepState = {
  flow: WizardFlow
  steps: readonly WizardStep[]
  /** Rang de l'étape en cours ; `steps.length` sur le récapitulatif final, `-1` hors du parcours. */
  currentIndex: number
  currentStep: WizardStep | undefined
  /**
   * Rang de l'étape la plus avancée dont les hypothèses sont renseignées : au moins `currentIndex`.
   * En modification, la simulation existe déjà et tout est paramétré : `steps.length`.
   */
  furthestIndex: number
  simulationId: string | undefined
  /**
   * L'étape a déjà été atteinte, même si l'utilisateur est revenu en arrière depuis. Une étape absente
   * du parcours (le territoire, en modification) est toujours acquise.
   */
  hasReached: (slug: WizardStepSlug) => boolean
}

/** Position dans le parcours démographique, dérivée de l'URL et, en création, de la progression retenue. */
export const useWizardStep = (): WizardStepState => {
  const pathname = usePathname()
  const params = useParams()
  const flow = getFlowFromPathname(pathname)
  const steps = getStepsForFlow(flow)
  const currentIndex = getCurrentStepIndex(pathname)
  const progress = useContext(WizardProgressContext)
  const furthestIndex = flow === 'modification' ? steps.length : Math.max(currentIndex, progress ?? currentIndex)

  const hasReached = (slug: WizardStepSlug) => {
    const index = getStepIndex(slug, flow)
    return currentIndex >= 0 && index <= furthestIndex
  }

  return {
    currentIndex,
    currentStep: steps[currentIndex],
    flow,
    furthestIndex,
    hasReached,
    simulationId: flow === 'modification' && params.id ? String(params.id) : undefined,
    steps,
  }
}
