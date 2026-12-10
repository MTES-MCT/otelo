'use client'

import { fr } from '@codegouvfr/react-dsfr'
import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import CallOut from '@codegouvfr/react-dsfr/CallOut'
import classNames from 'classnames'
import { ACCESS_ADMIN_EMAIL, ACCESS_MAP_URL, ACTE_ENGAGEMENT_URL, DEMARCHES_SIMPLIFIEES_URL } from '~/utils/resources'
import styles from './access.module.css'
import { type AccessTrackingAction, trackAccess } from './tracking'

const CALLOUT_TITLE_AS = { h3: 'h4', h4: 'h5', h5: 'h6', p: 'p' } as const

type AccessAuthorizationOptionsProps = {
  /** `p` lorsque l'encart précède le `h1` de la page, pour ne pas casser la hiérarchie des titres. */
  titleAs: 'h3' | 'h4' | 'h5' | 'p'
  trackingAction: AccessTrackingAction
  /** Renvoi vers la carte des accès, masqué sur la carte elle-même. */
  showMapLink?: boolean
}

/** Les deux cas de l'autorisation d'accès (première demande ou ajout au dossier existant), puis le renvoi vers la carte des accès. */
export const AccessAuthorizationOptions = ({ titleAs: Title, trackingAction, showMapLink = true }: AccessAuthorizationOptionsProps) => (
  <>
    <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-mb-3w')}>
      <div className={fr.cx('fr-col-12', 'fr-col-md-6')}>
        <div className={classNames(styles.box, styles.case)}>
          <Title className={fr.cx('fr-h6', 'fr-mb-1w')}>Votre structure n'a pas encore accès ?</Title>
          <p className={fr.cx('fr-text--sm', 'fr-mb-3w')}>Déposez une demande accompagnée de l'acte d'engagement signé.</p>
          <ButtonsGroup
            className={styles.caseButtons}
            buttonsSize="small"
            inlineLayoutWhen="always"
            buttons={[
              {
                children: 'Déposer une demande',
                priority: 'primary',
                iconId: 'fr-icon-external-link-line',
                iconPosition: 'right',
                linkProps: {
                  href: DEMARCHES_SIMPLIFIEES_URL,
                  target: '_blank',
                  rel: 'noreferrer',
                  onClick: () => trackAccess(trackingAction, 'demarches-simplifiees'),
                },
              },
              {
                children: "Télécharger l'acte d'engagement",
                priority: 'tertiary',
                iconId: 'fr-icon-download-line',
                iconPosition: 'right',
                linkProps: {
                  href: ACTE_ENGAGEMENT_URL,
                  target: '_blank',
                  onClick: () => trackAccess(trackingAction, 'telechargement acte'),
                },
              },
            ]}
          />
        </div>
      </div>
      <div className={fr.cx('fr-col-12', 'fr-col-md-6')}>
        <div className={classNames(styles.box, styles.case)}>
          <Title className={fr.cx('fr-h6', 'fr-mb-1w')}>Votre structure a déjà accès ?</Title>
          <p className={fr.cx('fr-text--sm', 'fr-mb-0')}>
            Ajoutez votre nom et votre adresse e-mail au dossier existant : écrivez aux administrateurs d'Otelo à{' '}
            <a href={`mailto:${ACCESS_ADMIN_EMAIL}`} onClick={() => trackAccess(trackingAction, 'ajout au dossier')}>
              {ACCESS_ADMIN_EMAIL}
            </a>
            , en indiquant le nom de votre structure. Utilisez la même adresse e-mail que celle de votre compte Otelo.
          </p>
        </div>
      </div>
    </div>
    {showMapLink && (
      <CallOut
        title="Comment savoir si ma structure a accès à Otelo ?"
        titleAs={CALLOUT_TITLE_AS[Title]}
        iconId="fr-icon-map-pin-2-line"
        className={fr.cx('fr-mb-0')}
        buttonProps={{
          children: 'Consulter la carte des accès',
          priority: 'secondary',
          linkProps: { href: ACCESS_MAP_URL, onClick: () => trackAccess(trackingAction, 'carte des acces') },
        }}
      >
        DDT(M), agences d'urbanisme, collectivités… Retrouvez sur la carte les structures qui disposent déjà d'un accès à Otelo.
      </CallOut>
    )}
  </>
)
