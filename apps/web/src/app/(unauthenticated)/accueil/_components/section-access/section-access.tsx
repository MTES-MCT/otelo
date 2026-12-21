import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import { AccessEligibility } from '~/components/access/access-eligibility'
import { AccessHowTo } from '~/components/access/access-how-to'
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
    <section id="acces" className={classNames(fr.cx('fr-py-12v'), styles.section)}>
      <div className={fr.cx('fr-container')}>
        <h2 className={fr.cx('fr-h2', 'fr-mb-2w')}>Accéder à l'outil d'estimation</h2>
        <p className={fr.cx('fr-text--lead', 'fr-mb-6w')}>
          L'utilisation de l'outil d'estimation des besoins en logements est gratuite, mais soumise à une autorisation du ministère de la
          Transition écologique.
        </p>
        <AccessEligibility trackingAction="encart acces" />
        <hr className={fr.cx('fr-mt-6w', 'fr-pb-6w')} />
        <AccessHowTo title="Comment accéder à Otelo ?" titleAs="h3" showSignUp={!session} trackingAction="encart acces" />
      </div>
    </section>
  )
}
