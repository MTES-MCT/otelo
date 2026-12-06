import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import { AccessStepsBlock } from '~/components/access/access-steps-block'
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
        <AccessStepsBlock
          title="Comment accéder à l'estimation des besoins en logement ?"
          showSignUp={!session}
          trackingAction="encart acces"
        >
          La création d'un compte ne suffit pas : l'accès doit être validé par le ministère de la Transition écologique, sur demande déposée
          via Démarches Simplifiées.
        </AccessStepsBlock>
      </div>
    </section>
  )
}
