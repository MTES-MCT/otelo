import logoCerema from '@assets/img/logo-cerema.svg'
import logoMinistere from '@assets/img/logo-ministere.svg'
import { fr } from '@codegouvfr/react-dsfr'
import { Badge } from '@codegouvfr/react-dsfr/Badge'
import { ButtonsGroup } from '@codegouvfr/react-dsfr/ButtonsGroup'
import classNames from 'classnames'
import Image from 'next/image'
import type { Session } from '~/lib/auth/server'
import { GUIDE_URL } from '~/utils/resources'
import { ResultsPreview } from './results-preview'
import styles from './section-hero.module.css'

type SectionHeroProps = {
  session: Session | null
}

export const SectionHero = ({ session }: SectionHeroProps) => {
  const mainButton = session
    ? { children: 'Élaborer un scénario', linkProps: { href: '/simulation/choix-du-territoire' } }
    : {
        children: 'Demander un accès',
        iconId: 'fr-icon-arrow-right-line' as const,
        iconPosition: 'right' as const,
        linkProps: { href: '#acces' },
      }

  return (
    <section className={classNames(fr.cx('fr-py-16v'), styles.heroSection)}>
      <div className={fr.cx('fr-container')}>
        <div className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-grid-row--middle'), styles.row)}>
          <div className={fr.cx('fr-col-12', 'fr-col-lg-7')}>
            <Badge severity="info" noIcon>
              Service public gratuit
            </Badge>
            <h1 className={classNames(fr.cx('fr-mt-2w'), styles.title)}>
              Otelo, estimez finement les besoins en logement de votre territoire
            </h1>
            <p className={fr.cx('fr-text--lead', 'fr-mb-4w')}>
              Construisez les <strong>scénarios de besoins en logements adaptés à vos documents d'urbanisme</strong> grâce à notre
              méthodologie de référence, aux millions de données territoriales analysées automatiquement, à nos guides sur les enjeux de mal
              logement, sobriété foncière et vacance immobilière.
            </p>
            <ButtonsGroup
              inlineLayoutWhen="sm and up"
              buttonsSize="large"
              buttons={[mainButton, { children: 'Découvrir la méthodologie', priority: 'secondary', linkProps: { href: GUIDE_URL } }]}
            />
            <p className={fr.cx('fr-info-text', 'fr-mt-1w', 'fr-mb-0')}>
              Connexion requise uniquement pour estimer les besoins en logement d'un territoire — Accès libre à toutes les autres
              fonctionnalités.
            </p>
            <div className={classNames(fr.cx('fr-mt-5w', 'fr-pt-4w'), styles.creators)}>
              <p className={fr.cx('fr-text--bold', 'fr-text--lg', 'fr-mb-0')}>
                Une petite révolution <br />
                créée par :
              </p>
              <Image src={logoMinistere} className={styles.logoMinistere} alt="Ministère de la Transition Écologique" />
              <Image src={logoCerema} className={styles.logoCerema} alt="Cerema" />
            </div>
          </div>
          <div className={fr.cx('fr-col-12', 'fr-col-lg-5')}>
            <ResultsPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
