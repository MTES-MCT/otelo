'use client'

import { fr } from '@codegouvfr/react-dsfr'
import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import styles from './access.module.css'
import { AccessAuthorizationOptions } from './access-authorization-options'
import { type AccessTrackingAction, trackAccess } from './tracking'

type AccessHowToProps = {
  title: string
  /** `p` lorsque l'encart précède le `h1` de la page, pour ne pas casser la hiérarchie des titres. */
  titleAs: 'h2' | 'h3' | 'p'
  /** Bouton « Créer mon compte », masqué sur la page d'inscription ou pour un utilisateur déjà connecté. */
  showSignUp: boolean
  trackingAction: AccessTrackingAction
}

/** Rubrique « Comment accéder à Otelo ? » : disposer d'un compte, puis d'une autorisation d'accès pour sa structure. */
export const AccessHowTo = ({ title, titleAs: Title, showSignUp, trackingAction }: AccessHowToProps) => {
  const StepTitle = Title === 'p' ? 'p' : Title === 'h2' ? 'h3' : 'h4'
  const caseTitleAs = Title === 'p' ? 'p' : Title === 'h2' ? 'h4' : 'h5'

  return (
    <div>
      <Title className={fr.cx(Title === 'h3' ? 'fr-h4' : 'fr-h3', 'fr-mb-3w')}>{title}</Title>
      <ol className={styles.steps}>
        <li className={styles.step}>
          <span className={styles.stepNumber} aria-hidden="true">
            1
          </span>
          <div className={styles.stepBody}>
            <StepTitle className={fr.cx('fr-h6', 'fr-mb-1v')}>Disposer d'un compte</StepTitle>
            <p className={fr.cx('fr-mb-2w')}>Créez votre compte Otelo avec votre adresse e-mail professionnelle ou via ProConnect.</p>
            {showSignUp && (
              <Button
                priority="primary"
                size="small"
                linkProps={{ href: '/inscription', onClick: () => trackAccess(trackingAction, 'inscription') }}
              >
                Créer mon compte
              </Button>
            )}
          </div>
        </li>
        <li className={classNames(styles.step, fr.cx('fr-mt-4w'))}>
          <span className={styles.stepNumber} aria-hidden="true">
            2
          </span>
          <div className={styles.stepBody}>
            <StepTitle className={fr.cx('fr-h6', 'fr-mb-1v')}>Disposer d'une autorisation d'accès</StepTitle>
            <p className={fr.cx('fr-mb-3w')}>
              Une seule demande d'accès est nécessaire par structure. Elle peut concerner plusieurs utilisateurs.
            </p>
            <AccessAuthorizationOptions titleAs={caseTitleAs} trackingAction={trackingAction} />
          </div>
        </li>
      </ol>
    </div>
  )
}
