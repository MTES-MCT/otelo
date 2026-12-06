import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import styles from './access-steps.module.css'

const STEPS = [
  {
    title: 'Créez votre compte',
    description: 'Avec votre adresse e-mail ou via ProConnect.',
  },
  {
    title: 'Déposez votre demande sur Démarches Simplifiées',
    description: "Joignez l'acte d'engagement signé et utilisez la même adresse e-mail que celle de votre compte Otelo.",
  },
  {
    title: 'Élaborez vos scénarios',
    description: 'Votre accès est activé automatiquement dès que votre demande est acceptée.',
  },
]

type AccessStepsProps = {
  /** `p` lorsque l'encart précède le `h1` de la page, pour ne pas casser la hiérarchie des titres. */
  stepTitleAs?: 'h3' | 'p'
}

export const AccessSteps = ({ stepTitleAs: StepTitle = 'h3' }: AccessStepsProps) => (
  <ol className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-mb-5w'), styles.steps)}>
    {STEPS.map((step, index) => (
      <li key={step.title} className={classNames(fr.cx('fr-col-12', 'fr-col-md-4'), styles.step)}>
        <span className={styles.stepNumber} aria-hidden="true">
          {index + 1}
        </span>
        <div>
          <StepTitle className={fr.cx('fr-h6', 'fr-mb-1v')}>{step.title}</StepTitle>
          <p className={fr.cx('fr-text--sm', 'fr-mb-0')}>{step.description}</p>
        </div>
      </li>
    ))}
  </ol>
)
