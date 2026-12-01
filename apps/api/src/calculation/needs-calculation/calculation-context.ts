import { AsyncLocalStorage } from 'node:async_hooks'

export interface CalculationContext {
  coefficient: number
  baseYear: number
  millesime: string
}

type TContextScenario = { b1_horizon_resorption: number; projection: number; millesime: string }

/**
 * Part du besoin en stock retenue à l'horizon de projection.
 *
 * Reprend tel quel le calcul historique : les deux arguments sont des années (2050, 2030), si bien
 * que la valeur reste proche de 1. Son sens métier reste à trancher ; il ne doit en tout cas plus
 * dépendre du chemin d'appel.
 */
export const resorptionCoefficient = (horizonResorption: number, projection: number = 6): number =>
  projection < horizonResorption ? projection / horizonResorption : 1

/** Contexte d'un calcul, déduit du seul scénario calculé. */
export const calculationContextFor = (scenario: TContextScenario): CalculationContext => ({
  coefficient: resorptionCoefficient(scenario.b1_horizon_resorption, scenario.projection),
  baseYear: Number(scenario.millesime),
  millesime: scenario.millesime,
})

const storage = new AsyncLocalStorage<CalculationContext>()

/**
 * Exécute un calcul dans le contexte donné.
 *
 * Le contexte suit la chaîne asynchrone du calcul : deux calculs lancés en parallèle (export
 * PowerPoint, groupe d'EPCI) gardent chacun le leur.
 */
export const runWithCalculationContext = <T>(context: CalculationContext, task: () => Promise<T>): Promise<T> => storage.run(context, task)

const currentCalculationContext = (): CalculationContext => {
  const context = storage.getStore()
  if (!context) {
    throw new Error('Contexte de calcul absent : le calcul doit passer par NeedsCalculationService.calculate.')
  }
  return context
}

/**
 * Valeur injectée sous le jeton `'CalculationContext'`.
 *
 * Le contexte était auparavant un provider à portée requête, construit à partir de
 * `request.params.simulationId` avant même l'exécution des guards : les routes sans ce paramètre
 * (lien de partage, export PowerPoint, API externe) ou calculant plusieurs simulations (groupe
 * d'EPCI) recevaient le millésime du pack actif et un coefficient de 1. Chaque lecture renvoie
 * désormais le contexte du calcul en cours.
 */
export const scopedCalculationContext: CalculationContext = Object.freeze({
  get coefficient() {
    return currentCalculationContext().coefficient
  },
  get baseYear() {
    return currentCalculationContext().baseYear
  },
  get millesime() {
    return currentCalculationContext().millesime
  },
})
