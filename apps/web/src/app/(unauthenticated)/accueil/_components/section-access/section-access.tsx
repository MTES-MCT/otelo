import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import type { Session } from '~/lib/auth/server'
import { AccessRequestButtons } from './access-request-buttons'
import styles from './section-access.module.css'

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

type SectionAccessProps = {
  session: Session | null
}

export const SectionAccess = ({ session }: SectionAccessProps) => {
  if (session?.user.hasAccess || session?.user.role === 'ADMIN') {
    return null
  }

  return (
    <section className={classNames(fr.cx('fr-py-12v'), styles.section)}>
      <div className={fr.cx('fr-container')}>
        <h2 className={fr.cx('fr-h3', 'fr-mb-2w')}>Comment accéder à l'estimation des besoins en logement ?</h2>
        <p className={fr.cx('fr-mb-5w')}>
          La création d'un compte ne suffit pas : l'accès doit être validé par le ministère de la Transition écologique, sur demande déposée
          via Démarches Simplifiées.
        </p>
        <ol className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-mb-5w'), styles.steps)}>
          {STEPS.map((step, index) => (
            <li key={step.title} className={classNames(fr.cx('fr-col-12', 'fr-col-md-4'), styles.step)}>
              <span className={styles.stepNumber} aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3 className={fr.cx('fr-h6', 'fr-mb-1v')}>{step.title}</h3>
                <p className={fr.cx('fr-text--sm', 'fr-mb-0')}>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
        <AccessRequestButtons showSignUp={!session} />
      </div>
    </section>
  )
}
