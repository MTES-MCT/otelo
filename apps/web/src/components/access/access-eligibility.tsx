'use client'

import { fr } from '@codegouvfr/react-dsfr'
import CallOut from '@codegouvfr/react-dsfr/CallOut'
import classNames from 'classnames'
import { ACCESS_ADMIN_EMAIL, ACTE_ENGAGEMENT_URL } from '~/utils/resources'
import styles from './access.module.css'
import { type AccessTrackingAction, trackAccess } from './tracking'

const ELIGIBLE_STRUCTURES = [
  {
    title: 'Collectivités territoriales et leurs groupements',
    examples: 'Communes, intercommunalités, structures porteuses de SCoT…',
  },
  {
    title: "Services déconcentrés de l'État",
    examples: 'DDT(M), DREAL…',
  },
  {
    title: 'Organismes publics et parapublics',
    examples: "Agences d'urbanisme, établissements publics fonciers, bailleurs sociaux…",
  },
]

type AccessEligibilityProps = {
  trackingAction: AccessTrackingAction
}

/** Rubrique « Qui peut accéder à l'outil ? » : structures éligibles et cas des bureaux d'études. */
export const AccessEligibility = ({ trackingAction }: AccessEligibilityProps) => (
  <div>
    <h3 className={fr.cx('fr-h4', 'fr-mb-3w')}>Qui peut accéder à l'outil ?</h3>
    <ul className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-mb-3w'), styles.list)}>
      {ELIGIBLE_STRUCTURES.map((structure) => (
        <li key={structure.title} className={fr.cx('fr-col-12', 'fr-col-md-4')}>
          <div className={styles.box}>
            <p className={fr.cx('fr-text--bold', 'fr-mb-1v')}>{structure.title}</p>
            <p className={fr.cx('fr-text--sm', 'fr-mb-0')}>{structure.examples}</p>
          </div>
        </li>
      ))}
    </ul>
    <CallOut
      title="Vous travaillez dans un bureau d'études ?"
      titleAs="h4"
      iconId="fr-icon-briefcase-line"
      className={fr.cx('fr-mb-0')}
      buttonProps={{
        children: "Télécharger l'acte d'engagement",
        priority: 'secondary',
        iconId: 'fr-icon-download-line',
        iconPosition: 'right',
        linkProps: {
          href: ACTE_ENGAGEMENT_URL,
          target: '_blank',
          onClick: () => trackAccess(trackingAction, 'telechargement acte bureau etudes'),
        },
      }}
    >
      Vous pouvez accéder à l'outil dans le cadre d'une mission d'estimation des besoins en logements réalisée pour le compte d'une
      structure éligible. Cette structure, qui doit elle-même disposer d'un accès, écrit à{' '}
      <a href={`mailto:${ACCESS_ADMIN_EMAIL}`}>{ACCESS_ADMIN_EMAIL}</a> en indiquant le nom et l'adresse e-mail des personnes concernées du
      bureau d'études, et joint l'acte d'engagement signé.
    </CallOut>
  </div>
)
