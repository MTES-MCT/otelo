import { useMediaQuery } from 'usehooks-ts'

/**
 * Vrai sous le point de rupture `md` du DSFR (48em), celui qu'emploient les feuilles de style.
 *
 * À réserver aux réglages qui ne s'expriment pas en CSS — une propriété de graphique Recharts,
 * par exemple. Faux au premier rendu, serveur compris : le rendu par défaut reste celui du bureau.
 */
export const useIsMobile = (): boolean => useMediaQuery('(max-width: 47.98em)', { initializeWithValue: false })
