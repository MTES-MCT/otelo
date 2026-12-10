import { trackEvent } from '~/lib/tracking'

/** Action Matomo distinguant l'emplacement de l'encart d'accès (voir `TRACKING.md`). */
export type AccessTrackingAction = 'encart acces' | 'encart acces connexion' | 'encart acces inscription' | 'carte des acces'

export const trackAccess = (action: AccessTrackingAction, name: string) => trackEvent({ action, category: 'Authentification', name })
