'use client'

import { FC, useEffect } from 'react'
import { toast } from 'sonner'

/**
 * Lien envoyé dans l'e-mail de vérification : better-auth redirige vers
 * `EMAIL_VERIFICATION_CALLBACK_URL` en cas de succès, et y ajoute `error=<code>` en cas d'échec.
 */
export const EMAIL_VERIFICATION_CALLBACK_URL = '/connexion?verified=true'

const VERIFICATION_ERRORS: Record<string, string> = {
  TOKEN_EXPIRED: 'Le lien de confirmation a expiré. Connectez-vous pour recevoir un nouveau lien.',
}

const DEFAULT_VERIFICATION_ERROR = 'Le lien de confirmation est invalide. Connectez-vous pour recevoir un nouveau lien.'

type EmailVerificationToastProps = {
  verified?: string
  error?: string
}

export const EmailVerificationToast: FC<EmailVerificationToastProps> = ({ verified, error }) => {
  useEffect(() => {
    if (!verified) return

    // L'id évite le doublon lorsque l'effet est rejoué (StrictMode).
    if (error) {
      toast.error(VERIFICATION_ERRORS[error] ?? DEFAULT_VERIFICATION_ERROR, { id: 'email-verification' })
    } else {
      toast.success('Votre adresse e-mail est confirmée : votre compte est maintenant actif. Vous pouvez vous connecter.', {
        id: 'email-verification',
      })
    }

    // Retire les paramètres pour ne pas réafficher le message au rechargement.
    window.history.replaceState(null, '', '/connexion')
  }, [verified, error])

  return null
}
