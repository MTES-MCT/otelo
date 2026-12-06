'use client'

import type { ButtonProps } from '@codegouvfr/react-dsfr/Button'
import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import { trackEvent } from '~/lib/tracking'
import { ACTE_ENGAGEMENT_URL, DEMARCHES_SIMPLIFIEES_URL } from '~/utils/resources'

type AccessRequestButtonsProps = {
  /** Masqué pour un utilisateur déjà connecté (compte créé, accès en attente). */
  showSignUp: boolean
  /** Action Matomo distinguant l'emplacement de l'encart (voir `TRACKING.md`). */
  trackingAction: 'encart acces' | 'encart acces connexion' | 'encart acces inscription'
}

export const AccessRequestButtons = ({ showSignUp, trackingAction }: AccessRequestButtonsProps) => {
  const track = (name: string) => trackEvent({ action: trackingAction, category: 'Authentification', name })

  const signUpButton: ButtonProps = {
    children: 'Créer mon compte',
    priority: 'primary',
    linkProps: { href: '/inscription', onClick: () => track('inscription') },
  }

  const demarchesButton: ButtonProps = {
    children: 'Déposer ma demande',
    priority: showSignUp ? 'secondary' : 'primary',
    iconId: 'fr-icon-external-link-line',
    iconPosition: 'right',
    linkProps: { href: DEMARCHES_SIMPLIFIEES_URL, target: '_blank', rel: 'noreferrer', onClick: () => track('demarches-simplifiees') },
  }

  const acteButton: ButtonProps = {
    children: "Télécharger l'acte d'engagement",
    priority: 'tertiary',
    iconId: 'fr-icon-download-line',
    iconPosition: 'right',
    linkProps: { href: ACTE_ENGAGEMENT_URL, target: '_blank', onClick: () => track('telechargement acte') },
  }

  return (
    <ButtonsGroup
      inlineLayoutWhen="md and up"
      buttons={showSignUp ? [signUpButton, demarchesButton, acteButton] : [demarchesButton, acteButton]}
    />
  )
}
