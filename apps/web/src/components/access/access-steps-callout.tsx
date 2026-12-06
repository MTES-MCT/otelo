import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import type { ReactNode } from 'react'
import { AccessRequestButtons } from './access-request-buttons'
import { AccessSteps } from './access-steps'

type AccessStepsCalloutProps = {
  title: string
  children: ReactNode
  showSignUp: boolean
  trackingAction: 'encart acces connexion' | 'encart acces inscription'
  className?: string
}

/**
 * Encart des pages d'authentification. Le titre est un `p` : l'encart peut précéder
 * le `h1` du formulaire sans casser la hiérarchie des titres.
 */
export const AccessStepsCallout = ({ title, children, showSignUp, trackingAction, className }: AccessStepsCalloutProps) => (
  <div className={classNames(fr.cx('fr-callout'), className)}>
    <p className={fr.cx('fr-callout__title', 'fr-mb-2w')}>{title}</p>
    <p className={fr.cx('fr-callout__text', 'fr-mb-4w')}>{children}</p>
    <AccessSteps stepTitleAs="p" />
    <AccessRequestButtons showSignUp={showSignUp} trackingAction={trackingAction} />
  </div>
)
