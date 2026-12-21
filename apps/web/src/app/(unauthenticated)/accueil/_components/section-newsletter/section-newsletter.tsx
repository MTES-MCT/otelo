import { fr } from '@codegouvfr/react-dsfr'
import { Button } from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { NEWSLETTER_URL } from '~/utils/resources'
import styles from './section-newsletter.module.css'

export const SectionNewsletter = () => (
  <section className={classNames(fr.cx('fr-py-14v'), styles.section)}>
    <div className={fr.cx('fr-container')}>
      <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters')}>
        <div className={fr.cx('fr-col-12', 'fr-col-md-6')}>
          <h2 className={fr.cx('fr-h3', 'fr-mb-2w')}>Newsletter</h2>
          <p className={fr.cx('fr-text--lg', 'fr-mb-3w')}>
            Suivez l'actualité d'Otelo : nouvelles fonctionnalités, données mises à jour, prochains webinaires.
          </p>
          <Button linkProps={{ href: NEWSLETTER_URL, target: '_blank', rel: 'noreferrer' }}>S'abonner</Button>
        </div>
        <div className={fr.cx('fr-col-12', 'fr-col-md-6')}>
          <div className={styles.contact}>
            <h2 className={fr.cx('fr-h3', 'fr-mb-2w')}>Une question ?</h2>
            <p className={fr.cx('fr-text--lg', 'fr-mb-3w')}>
              L'équipe Otelo vous répond et vous accompagne dans la prise en main de l'outil.
            </p>
            <Button priority="secondary" linkProps={{ href: '/contact' }}>
              Nous contacter
            </Button>
          </div>
        </div>
      </div>
    </div>
  </section>
)
