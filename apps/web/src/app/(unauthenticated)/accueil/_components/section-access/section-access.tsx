import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import { AccessRequestButtons } from '~/components/access/access-request-buttons'
import { AccessSteps } from '~/components/access/access-steps'
import type { Session } from '~/lib/auth/server'
import styles from './section-access.module.css'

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
        <AccessSteps />
        <AccessRequestButtons showSignUp={!session} trackingAction="encart acces" />
      </div>
    </section>
  )
}
