'use client'

import { fr } from '@codegouvfr/react-dsfr'
import { Button } from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import Link from 'next/link'
import accessStyles from '~/components/access/access.module.css'
import { ELIGIBLE_STRUCTURES } from '~/components/access/access-eligibility'
import { trackAccess } from '~/components/access/tracking'
import { ACCESS_MAP_URL, ACTE_ENGAGEMENT_URL, DEMARCHES_SIMPLIFIEES_URL } from '~/utils/resources'
import styles from './section-access.module.css'

const TRACKING_ACTION = 'encart acces'

type AccessSummaryProps = {
  /** Bouton « Créer mon compte », masqué pour un utilisateur déjà connecté. */
  showSignUp: boolean
}

/** Version condensée des rubriques « qui peut accéder » et « comment accéder », propre à la page d'accueil. */
export const AccessSummary = ({ showSignUp }: AccessSummaryProps) => (
  <>
    <h3 className={fr.cx('fr-h4', 'fr-mb-3w')}>Qui peut accéder à l'outil ?</h3>
    <ul className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-mb-2w'), accessStyles.list)}>
      {ELIGIBLE_STRUCTURES.map((structure) => (
        <li key={structure.title} className={fr.cx('fr-col-12', 'fr-col-md-4')}>
          <div className={accessStyles.box}>
            <p className={fr.cx('fr-text--bold', 'fr-mb-1v')}>{structure.title}</p>
            <p className={fr.cx('fr-text--sm', 'fr-mb-0')}>{structure.examples}</p>
          </div>
        </li>
      ))}
    </ul>
    <p className={fr.cx('fr-mb-0')}>
      <strong>Vous travaillez dans un bureau d'études ?</strong> L'accès est possible dans le cadre d'une mission réalisée pour le compte
      d'une structure éligible.{' '}
      <a
        href={ACTE_ENGAGEMENT_URL}
        target="_blank"
        rel="noreferrer"
        onClick={() => trackAccess(TRACKING_ACTION, 'telechargement acte bureau etudes')}
      >
        Télécharger l'acte d'engagement
      </a>
    </p>

    <hr className={fr.cx('fr-mt-5w', 'fr-pb-5w')} />

    <h3 className={fr.cx('fr-h4', 'fr-mb-3w')}>Comment accéder à Otelo ?</h3>
    <ol className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters'), accessStyles.steps)}>
      <li className={classNames(fr.cx('fr-col-12', 'fr-col-md-6'), styles.step)}>
        <span className={accessStyles.stepNumber} aria-hidden="true">
          1
        </span>
        <div className={accessStyles.stepBody}>
          <h4 className={fr.cx('fr-h6', 'fr-mb-1v')}>Disposer d'un compte</h4>
          <p className={fr.cx('fr-mb-2w')}>Créez votre compte Otelo avec votre adresse e-mail professionnelle ou via ProConnect.</p>
          {showSignUp && (
            <Button linkProps={{ href: '/inscription', onClick: () => trackAccess(TRACKING_ACTION, 'inscription') }}>
              Créer mon compte
            </Button>
          )}
        </div>
      </li>
      <li className={classNames(fr.cx('fr-col-12', 'fr-col-md-6'), styles.step)}>
        <span className={accessStyles.stepNumber} aria-hidden="true">
          2
        </span>
        <div className={accessStyles.stepBody}>
          <h4 className={fr.cx('fr-h6', 'fr-mb-1v')}>Disposer d'une autorisation d'accès</h4>
          <p className={fr.cx('fr-mb-2w')}>
            Une seule demande d'accès est nécessaire par structure. Elle peut concerner plusieurs utilisateurs.
          </p>
          <ul className={classNames(fr.cx('fr-mb-0'), accessStyles.list)}>
            <li>
              <a
                href={DEMARCHES_SIMPLIFIEES_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackAccess(TRACKING_ACTION, 'demarches-simplifiees')}
              >
                Déposer une demande
              </a>
            </li>
            <li>
              <Link href={ACCESS_MAP_URL} onClick={() => trackAccess(TRACKING_ACTION, 'carte des acces')}>
                Consulter la carte des structures déjà autorisées
              </Link>
            </li>
          </ul>
        </div>
      </li>
    </ol>
  </>
)
