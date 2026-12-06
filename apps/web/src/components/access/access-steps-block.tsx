import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import type { ReactNode } from 'react'
import { AccessRequestButtons } from './access-request-buttons'
import { AccessSteps } from './access-steps'
import styles from './access-steps-block.module.css'

type AccessStepsBlockProps = {
  title: string
  /** `p` lorsque le bloc précède le `h1` de la page, pour ne pas casser la hiérarchie des titres. */
  titleAs?: 'h2' | 'p'
  children: ReactNode
  /** Affiche les trois étapes numérotées au-dessus des boutons. */
  showSteps?: boolean
  showSignUp: boolean
  trackingAction: 'encart acces' | 'encart acces connexion' | 'encart acces inscription'
  /** Fond et marges propres, pour un bloc posé dans une page plutôt que dans une section pleine largeur. */
  framed?: boolean
  className?: string
}

export const AccessStepsBlock = ({
  title,
  titleAs: Title = 'h2',
  children,
  showSteps = true,
  showSignUp,
  trackingAction,
  framed = false,
  className,
}: AccessStepsBlockProps) => (
  <div className={classNames(framed && styles.framed, className)}>
    <Title className={fr.cx('fr-h3', 'fr-mb-2w')}>{title}</Title>
    <p className={fr.cx('fr-mb-5w')}>{children}</p>
    {showSteps && <AccessSteps stepTitleAs={Title === 'h2' ? 'h3' : 'p'} />}
    <AccessRequestButtons showSignUp={showSignUp} trackingAction={trackingAction} />
  </div>
)
