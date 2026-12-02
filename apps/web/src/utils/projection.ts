const FALLBACK_MILLESIME = 2021

export const MAX_PROJECTION_YEAR = 2050
export const DEFAULT_PROJECTION_YEAR = 2030

/**
 * Première année sélectionnable pour l'horizon de temps.
 *
 * La projection court du 1er janvier du millésime au 1er janvier de l'année choisie : viser le
 * millésime lui-même donnerait une période nulle (« 2022 → 2022 »). Le minimum est donc N+1.
 */
export const getMinProjectionYear = (millesime?: string | number | null): number => {
  const year = Number(millesime)
  return (Number.isFinite(year) && year > 0 ? year : FALLBACK_MILLESIME) + 1
}

/**
 * Période sur laquelle les taux de renouvellement urbain reconduits par défaut ont été mesurés.
 *
 * Elle suit le millésime des données : le pack 2022 porte des taux mesurés jusqu'en 2022, les
 * packs antérieurs jusqu'en 2021.
 */
export const getObservedRatesPeriodLabel = (millesime?: string | number | null): string => {
  const year = Number(millesime)
  return Number.isFinite(year) && year >= 2022 ? '2015 et 2022' : '2015 et 2021'
}

/**
 * Le pic de ménages est-il atteint dès l'année de départ du calcul ?
 *
 * Le moteur ramène au millésime tout pic antérieur (`FlowRequirementService.calculatePeakYear`) : un
 * territoire dont les ménages ne croissent plus a donc pour pic le millésime de sa simulation, et
 * non une année fixe.
 */
export const isPeakAtBaseYear = (peakYear: number | undefined, millesime: string | number): boolean =>
  peakYear !== undefined && peakYear <= Number(millesime)

/**
 * Dernière année de la période sur laquelle portent les besoins d'un EPCI.
 *
 * Sans pic après le millésime, seul le mal-logement reste à résorber : jusqu'à l'horizon de
 * résorption, dans la limite de la projection. Sinon, les besoins courent jusqu'au pic de ménages,
 * borné lui aussi par la projection.
 */
export const getNeedsPeriodEndYear = (
  peakYear: number,
  scenario: {
    millesime: string | number
    projection: number
    b1_horizon_resorption: number
  },
): number =>
  isPeakAtBaseYear(peakYear, scenario.millesime)
    ? Math.min(scenario.b1_horizon_resorption, scenario.projection)
    : Math.min(peakYear, scenario.projection)

/** Ramène une projection dans les bornes autorisées par le millésime. */
export const clampProjectionYear = (projection: number, millesime?: string | number | null): number => {
  const minYear = getMinProjectionYear(millesime)
  const year = Number.isFinite(projection) ? projection : DEFAULT_PROJECTION_YEAR
  return Math.min(Math.max(year, minYear), MAX_PROJECTION_YEAR)
}
