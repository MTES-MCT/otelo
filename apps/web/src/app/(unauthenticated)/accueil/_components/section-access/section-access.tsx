import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import type { Session } from '~/lib/auth/server'
import { SectionTag } from '../section-tag/section-tag'
import { AccessSummary } from './access-summary'
import styles from './section-access.module.css'

type SectionAccessProps = {
  session: Session | null
}

export const SectionAccess = ({ session }: SectionAccessProps) => {
  if (session?.user.hasAccess || session?.user.role === 'ADMIN') {
    return null
  }

  return (
    <section id="acces" className={classNames(fr.cx('fr-py-20v'), styles.section)}>
      <div className={fr.cx('fr-container')}>
        <SectionTag>Accès</SectionTag>
        <h2 className={fr.cx('fr-h2', 'fr-mt-2w', 'fr-mb-2w')}>Accéder à l'outil d'estimation</h2>
        <p className={fr.cx('fr-text--lead', 'fr-mb-6w')}>
          L'utilisation de l'outil d'estimation des besoins en logements est gratuite, mais soumise à une autorisation du ministère de la
          Transition écologique.
        </p>
        <AccessSummary showSignUp={!session} />
      </div>
    </section>
  )
}
