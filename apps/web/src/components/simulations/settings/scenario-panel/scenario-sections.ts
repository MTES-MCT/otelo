import { EstimationBreakdown, EstimationTermKey } from '@otelo/shared'
import { getStepIndex, getStepsForFlow, WizardFlow, WizardStepSlug } from '~/components/simulations/settings/wizard-steps'

/**
 * Registre de lecture de la colonne « Votre scénario » : comment les termes de l'estimation se
 * regroupent en lignes, à partir de quelle étape chaque ligne apparaît, et comment les blocs se
 * totalisent. Intitulés et règles d'affichage repris du référentiel « Volet estimation en cours ».
 *
 * Quatre blocs, qui suivent le calcul `(A+B+C+D+E+F) − (G+H+I+J)` de `buildEstimationBreakdown` :
 * - « Besoin en résidences principales supplémentaires » (A+B) : la démographie et le mal-logement ;
 * - « Demande liée à l'évolution du parc » (C+D+E+F) : ce que le parc consomme (fluidité, vacance,
 *   résidences secondaires, disparitions) ;
 * - « Offre mobilisable dans le parc existant » (G+H+I+J) : ce que le parc libère ;
 * - « Synthèse de votre estimation » : le besoin en logements supplémentaires (A…F), la part
 *   couverte par le parc existant (G…J) et, pour le reste, la construction neuve.
 *
 * Règles communes :
 * - une ligne n'apparaît qu'une fois son étape atteinte : rien n'est annoncé avant d'être calculable ;
 *   revenir sur une étape précédente ne la masque pas, ses hypothèses restant prises en compte ;
 * - une contribution conditionnelle (hausse ou baisse) n'apparaît que si elle compte au moins un
 *   logement : selon le sens d'évolution, elle passe d'elle-même du bloc 2 au bloc 3 ;
 * - un bloc garde son titre même quand il ne compte rien, et affiche 0 dès qu'il est calculé ;
 * - les sous-totaux somment les valeurs non arrondies, lignes masquées comprises (elles valent
 *   moins d'un logement), pour rester cohérents avec la synthèse.
 *
 * Le rattachement passe par le *slug* et jamais par un index en dur : le parcours de modification
 * n'a pas l'étape « choix du territoire » et décale tous les rangs (`wizard-steps.ts`).
 */

export type ScenarioSectionKey = 'households' | 'parcOffer' | 'mobilisable' | 'housingToFind'

type ScenarioRowDefinition = {
  key: string
  label: string
  /** Termes sommés dans la ligne. */
  terms: EstimationTermKey[]
  /** Étape qui paramètre la ligne : elle y est signalée « en cours ». */
  step: WizardStepSlug
  /**
   * Étape à partir de laquelle la ligne apparaît, si elle diffère de celle qui la paramètre.
   * Le mal-logement est calculé par Otelo dès la démographie, mais n'est présenté qu'une fois
   * l'étape démographique terminée, avec la fenêtre qui l'explique.
   */
  revealStep?: WizardStepSlug
  /** Renvoie vers la note de bas de colonne. */
  footnote?: boolean
  /** Hypothèse rappelée sous le libellé : scénario démographique, ou taux cible quand un seul EPCI est affiché. */
  detail?: ScenarioRowDetail
  /** La ligne n'est affichée que si elle compte au moins un logement. */
  onlyIfPositive?: boolean
  /** Tant que cette étape n'est pas atteinte, la valeur est signalée comme provisoire. */
  provisionalUntil?: WizardStepSlug
}

export type ScenarioRowDetail = 'demographicScenario' | 'shortTermVacancyRate' | 'longTermVacancyRate' | 'secondaryResidenceRate'

const HOUSEHOLDS_ROWS: ScenarioRowDefinition[] = [
  // A — affichée même nulle ou négative : c'est le point de départ de l'estimation.
  {
    key: 'demographic',
    label: 'Évolution du nombre de ménages',
    step: 'parametrages-demographique',
    terms: ['demographic'],
    detail: 'demographicScenario',
  },
  // B
  {
    key: 'badHousing',
    label: 'Résorption du mal-logement',
    step: 'parametrages-demographique',
    revealStep: 'taux-cibles-logements-vacants',
    terms: ['badHousing'],
    footnote: true,
  },
]

const PARC_OFFER_ROWS: ScenarioRowDefinition[] = [
  // C — la fluidité du parc a sa propre ligne : la fondre dans la vacance longue durée laissait
  // croire que celle-ci créait un besoin alors même que le scénario la remobilise.
  {
    key: 'shortTermVacancy',
    label: 'Maintien de la fluidité du parc',
    step: 'taux-cibles-logements-vacants',
    terms: ['fluidity'],
    detail: 'shortTermVacancyRate',
  },
  // D
  {
    key: 'longTermVacancy',
    label: 'Hausse de la vacance de longue durée',
    step: 'taux-cibles-logements-vacants',
    terms: ['vacancyIncrease'],
    detail: 'longTermVacancyRate',
    onlyIfPositive: true,
  },
  // E
  {
    key: 'secondaryResidences',
    label: 'Hausse du nombre de résidences secondaires',
    step: 'taux-cibles-residences-secondaires',
    terms: ['secondaryIncrease'],
    detail: 'secondaryResidenceRate',
    onlyIfPositive: true,
  },
  // F
  {
    key: 'disappearance',
    label: 'Disparitions nettes de logements',
    step: 'taux-restructuration-disparition',
    terms: ['disappearanceSurplus'],
    onlyIfPositive: true,
  },
]

const MOBILISABLE_ROWS: ScenarioRowDefinition[] = [
  // G — le volume dépend du parc total, que le taux de résidences secondaires fait encore varier.
  {
    key: 'longTermVacancyRemobilised',
    label: 'Remobilisation de logements vacants de longue durée',
    step: 'taux-cibles-logements-vacants',
    terms: ['vacancyRemobilised'],
    detail: 'longTermVacancyRate',
    onlyIfPositive: true,
    provisionalUntil: 'taux-cibles-residences-secondaires',
  },
  // J — pendant de la ligne « Maintien de la fluidité du parc » : la fluidité que le parc libère.
  {
    key: 'shortTermVacancyReleased',
    label: 'Libération de logements vacants de courte durée',
    step: 'taux-cibles-logements-vacants',
    terms: ['fluidityReleased'],
    onlyIfPositive: true,
  },
  // H
  {
    key: 'secondaryResidencesDecrease',
    label: 'Transformation de résidences secondaires',
    step: 'taux-cibles-residences-secondaires',
    terms: ['secondaryDecrease'],
    detail: 'secondaryResidenceRate',
    onlyIfPositive: true,
  },
  // I
  {
    key: 'appearance',
    label: 'Apparitions nettes de logements',
    step: 'taux-restructuration-disparition',
    terms: ['appearanceSurplus'],
    onlyIfPositive: true,
  },
]

const PROVISIONAL_NOTE = 'Provisoire : dépend aussi du taux de résidences secondaires'

export type ScenarioRow = {
  key: string
  label: string
  value: number
  isEditing: boolean
  footnote: boolean
  detail?: ScenarioRowDetail
  /** Réserve affichée sous le libellé, ex. une valeur encore provisoire. */
  note: string | null
  /** Ligne de résultat à mettre en évidence. */
  isHighlighted?: boolean
}

export type ScenarioSection = {
  key: ScenarioSectionKey
  title: string
  /** `null` tant qu'aucune ligne du bloc n'est calculée, et toujours pour la synthèse. */
  total: number | null
  /** Lignes à afficher : seules celles déjà calculées, et qui comptent quand elles sont conditionnelles. */
  rows: ScenarioRow[]
  /** Le bloc contient la ligne en cours de paramétrage. */
  isEditing: boolean
  /** Message affiché quand le bloc n'a aucune ligne à montrer. */
  emptyMessage: string
}

type ScenarioContext = {
  /** Étape affichée : ses lignes sont signalées « en cours ». */
  currentSlug: WizardStepSlug | undefined
  flow: WizardFlow
  /**
   * Rang de l'étape la plus avancée déjà atteinte (`useWizardStep`). Revenir en arrière ne masque
   * pas les lignes des étapes suivantes : leurs hypothèses sont renseignées et entrent dans le calcul.
   */
  furthestIndex: number
}

const isStepReached = (step: WizardStepSlug, { flow, furthestIndex }: ScenarioContext): boolean => {
  const stepIndex = getStepIndex(step, flow)
  return stepIndex >= 0 && stepIndex <= furthestIndex
}

const getStepLabel = (step: WizardStepSlug, flow: WizardFlow): string =>
  getStepsForFlow(flow).find((candidate) => candidate.slug === step)?.stepperLabel ?? ''

const sumTerms = (breakdown: EstimationBreakdown, terms: EstimationTermKey[]): number =>
  terms.reduce((sum, key) => sum + breakdown.values[key], 0)

type ComputedRow = { definition: ScenarioRowDefinition; row: ScenarioRow }

/** Lignes déjà calculables à cette étape ; `breakdown` absent, aucune ne l'est. */
const computeRows = (
  definitions: ScenarioRowDefinition[],
  breakdown: EstimationBreakdown | null,
  context: ScenarioContext,
): ComputedRow[] =>
  breakdown === null
    ? []
    : definitions
        .filter((definition) => isStepReached(definition.revealStep ?? definition.step, context))
        .map((definition) => ({
          definition,
          row: {
            detail: definition.detail,
            footnote: Boolean(definition.footnote),
            isEditing: definition.step === context.currentSlug,
            key: definition.key,
            label: definition.label,
            note: definition.provisionalUntil && !isStepReached(definition.provisionalUntil, context) ? PROVISIONAL_NOTE : null,
            value: sumTerms(breakdown, definition.terms),
          },
        }))

const buildTermSection = (
  key: ScenarioSectionKey,
  title: string,
  definitions: ScenarioRowDefinition[],
  breakdown: EstimationBreakdown | null,
  context: ScenarioContext,
  emptyMessage: string,
): ScenarioSection => {
  const computed = computeRows(definitions, breakdown, context)
  const rows = computed.filter(({ definition, row }) => !definition.onlyIfPositive || Math.round(row.value) > 0).map(({ row }) => row)

  return {
    emptyMessage,
    isEditing: rows.some((row) => row.isEditing),
    key,
    rows,
    title,
    total: computed.length > 0 ? computed.reduce((sum, { row }) => sum + row.value, 0) : null,
  }
}

const pendingMessage = (step: WizardStepSlug, flow: WizardFlow) => `Calculé à partir de l'étape « ${getStepLabel(step, flow)} ».`

export const buildScenarioSections = (breakdown: EstimationBreakdown | null, context: ScenarioContext): ScenarioSection[] => {
  const { flow } = context
  const parcStep: WizardStepSlug = 'taux-cibles-logements-vacants'
  const isParcReached = isStepReached(parcStep, context)

  const households = buildTermSection(
    'households',
    'Besoin en résidences principales supplémentaires',
    HOUSEHOLDS_ROWS,
    breakdown,
    context,
    pendingMessage('parametrages-demographique', flow),
  )
  const parcOffer = buildTermSection(
    'parcOffer',
    "Demande liée à l'évolution du parc",
    PARC_OFFER_ROWS,
    breakdown,
    context,
    isParcReached && breakdown ? 'Aucune demande liée au parc à ce stade du paramétrage.' : pendingMessage(parcStep, flow),
  )
  // Affiché même à zéro : dire qu'aucun logement n'est mobilisable est une information en soi.
  const mobilisable = buildTermSection(
    'mobilisable',
    'Offre mobilisable dans le parc existant',
    MOBILISABLE_ROWS,
    breakdown,
    context,
    isParcReached && breakdown ? 'Aucun logement mobilisable à ce stade du paramétrage.' : pendingMessage(parcStep, flow),
  )

  // Somme des sous-totaux des blocs 1 et 2, à partir des valeurs non arrondies.
  const additionalNeed = households.total === null ? null : households.total + (parcOffer.total ?? 0)
  const optimisation = mobilisable.total

  const summaryRow = (key: string, label: string, value: number, isHighlighted = false): ScenarioRow => ({
    footnote: false,
    isEditing: false,
    isHighlighted,
    key,
    label,
    note: null,
    value,
  })

  const housingToFind: ScenarioSection = {
    emptyMessage: pendingMessage('parametrages-demographique', flow),
    isEditing: false,
    key: 'housingToFind',
    rows:
      additionalNeed === null
        ? []
        : [
            summaryRow('additionalNeed', 'Besoin en logements supplémentaires', additionalNeed),
            ...(optimisation === null ? [] : [summaryRow('optimisation', 'Logements mobilisables dans le parc existant', optimisation)]),
            summaryRow('newConstruction', 'Besoin en construction neuve', additionalNeed - (optimisation ?? 0), true),
          ],
    title: 'Synthèse de votre estimation',
    // La synthèse n'a pas de volume propre : ses lignes en tiennent lieu.
    total: null,
  }

  return [households, parcOffer, mobilisable, housingToFind]
}
