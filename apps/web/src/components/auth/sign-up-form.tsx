'use client'

import { Button } from '@codegouvfr/react-dsfr/Button'
import { Input } from '@codegouvfr/react-dsfr/Input'
import { ProConnectButton } from '@codegouvfr/react-dsfr/ProConnectButton'
import { zodResolver } from '@hookform/resolvers/zod'
import classNames from 'classnames'
import Link from 'next/link'
import { FC, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import accessStyles from '~/components/access/access.module.css'
import { AccessAuthorizationOptions } from '~/components/access/access-authorization-options'
import { AccessHowTo } from '~/components/access/access-how-to'
import { EMAIL_VERIFICATION_CALLBACK_URL } from '~/components/auth/email-verification-toast'
import { RedAsterisk } from '~/components/ui/red-asterisk'
import { sendVerificationEmail, signIn, signUp } from '~/lib/auth/client'
import { TSignUp, ZSignUp } from '~/schemas/user'

const SignUpConfirmation: FC<{ email: string }> = ({ email }) => {
  const [isResending, setIsResending] = useState(false)

  const handleResend = async () => {
    setIsResending(true)
    const { error } = await sendVerificationEmail({ email, callbackURL: EMAIL_VERIFICATION_CALLBACK_URL })
    setIsResending(false)
    if (error) {
      toast.error("L'envoi de l'e-mail a échoué. Veuillez réessayer dans quelques instants.")
      return
    }
    toast.success('Un nouvel e-mail de confirmation vous a été envoyé.')
  }

  return (
    <div className="fr-container">
      <h1 className="fr-h3 fr-mb-3w">Vérifiez votre boîte mail</h1>
      <p>
        Nous avons envoyé un lien de confirmation à <strong>{email}</strong>. Cliquez sur ce lien pour activer votre compte, puis
        connectez-vous.
      </p>
      <p className="fr-text--sm fr-mb-6w">
        Vous ne trouvez pas l'e-mail ? Pensez à vérifier vos courriers indésirables, ou{' '}
        <button type="button" className="fr-link" onClick={handleResend} disabled={isResending}>
          renvoyez l'e-mail de confirmation
        </button>
        .
      </p>

      <div className={classNames(accessStyles.framed, 'fr-mb-6w')}>
        <h2 className="fr-h4 fr-mb-2w">Étape suivante : disposer d'une autorisation d'accès</h2>
        <p className="fr-mb-3w">
          Votre compte seul ne permet pas d'élaborer des scénarios : l'accès doit être autorisé pour votre structure. Utilisez l'adresse{' '}
          <strong>{email}</strong> dans la demande. Votre accès sera activé automatiquement dès que la demande sera acceptée.
        </p>
        <AccessAuthorizationOptions titleAs="h3" trackingAction="encart acces inscription" />
      </div>

      <Link className="fr-link fr-icon-arrow-right-line fr-link--icon-right" href="/connexion">
        Aller à la page de connexion
      </Link>
    </div>
  )
}

export const SignUpForm: FC = () => {
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TSignUp>({
    resolver: zodResolver(ZSignUp),
  })

  const onSubmit = async (data: TSignUp) => {
    setIsLoading(true)
    setAuthError(null)
    try {
      const result = await signUp.email({
        email: data.email,
        password: data.password,
        name: `${data.firstname} ${data.lastname}`,
        firstname: data.firstname,
        lastname: data.lastname,
        hasAccess: false,
        callbackURL: EMAIL_VERIFICATION_CALLBACK_URL,
      })
      if (result.error) {
        setAuthError('unknown')
        return
      }

      setSubmittedEmail(data.email)
    } catch (error) {
      console.error('Error signing up', error)
      setAuthError('unknown')
    } finally {
      setIsLoading(false)
    }
  }

  const onProConnectSignIn = async () => {
    try {
      await signIn.social({
        provider: 'proconnect',
      })
    } catch (error) {
      console.error('Error signing in with ProConnect', error)
    }
  }

  if (submittedEmail) {
    return <SignUpConfirmation email={submittedEmail} />
  }

  return (
    <div className="fr-container">
      <div className={classNames(accessStyles.framed, 'fr-mb-6w')}>
        <AccessHowTo title="Comment accéder à Otelo ?" titleAs="p" showSignUp={false} trackingAction="encart acces inscription" />
      </div>
      <div className="fr-flex fr-justify-content-space-between fr-direction-column fr-direction-md-row">
        <div>
          <h1 className="fr-h3 fr-mb-3w">Créer un compte avec votre adresse email</h1>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              label={
                <div className="fr-flex fr-direction-row fr-align-items-center fr-flex-gap-2v">
                  Prénom
                  <RedAsterisk />
                </div>
              }
              state={errors.firstname ? 'error' : 'default'}
              stateRelatedMessage={errors.firstname?.message}
              nativeInputProps={{
                ...register('firstname'),
                type: 'text',
                autoComplete: 'given-name',
                placeholder: 'Jean',
              }}
            />

            <Input
              label={
                <div className="fr-flex fr-direction-row fr-align-items-center fr-flex-gap-2v">
                  Nom
                  <RedAsterisk />
                </div>
              }
              state={errors.lastname ? 'error' : 'default'}
              stateRelatedMessage={errors.lastname?.message}
              nativeInputProps={{
                ...register('lastname'),
                type: 'text',
                autoComplete: 'family-name',
                placeholder: 'Dupont',
              }}
            />

            <Input
              label={
                <div className="fr-flex fr-direction-row fr-align-items-center fr-flex-gap-2v">
                  Adresse email
                  <RedAsterisk />
                </div>
              }
              state={errors.email ? 'error' : 'default'}
              stateRelatedMessage={errors.email?.message}
              nativeInputProps={{
                ...register('email'),
                type: 'email',
                autoComplete: 'email',
                placeholder: 'nom@domaine.fr',
              }}
            />

            <Input
              label={
                <div className="fr-flex fr-direction-row fr-align-items-center fr-flex-gap-2v">
                  Mot de passe
                  <RedAsterisk />
                </div>
              }
              state={errors.password ? 'error' : 'default'}
              stateRelatedMessage={errors.password?.message}
              nativeInputProps={{
                ...register('password'),
                type: 'password',
                autoComplete: 'new-password',
              }}
            />

            <Input
              label={
                <div className="fr-flex fr-direction-row fr-align-items-center fr-flex-gap-2v">
                  Confirmer le mot de passe
                  <RedAsterisk />
                </div>
              }
              state={errors.confirmPassword ? 'error' : 'default'}
              stateRelatedMessage={errors.confirmPassword?.message}
              nativeInputProps={{
                ...register('confirmPassword'),
                type: 'password',
                autoComplete: 'new-password',
              }}
            />

            {!!authError && (
              <div className="fr-alert fr-alert--error fr-mb-3w" role="alert">
                <p className="fr-alert__title">Échec de la création du compte</p>
                <p>Une erreur est survenue.</p>
              </div>
            )}

            <div className="fr-flex fr-justify-content-space-between fr-align-items-center">
              <div className="fr-flex fr-direction-column fr-direction-sm-row fr-align-items-center fr-flex-gap-2v">
                <p className="fr-mb-0">Déjà un compte ?</p>
                <Link className="fr-link" href="/connexion">
                  Se connecter
                </Link>
              </div>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Création en cours...' : 'Créer un compte'}
              </Button>
            </div>
          </form>
        </div>
        <div style={{ borderLeft: '1px solid var(--border-default-grey)' }}></div>
        <div className="fr-px-4w">
          <h2 className="fr-h3 fr-mb-3w">Créer un compte avec ProConnect</h2>
          <p className="fr-text--sm fr-mb-3w">Créez votre compte en quelques clics avec ProConnect</p>
          <ProConnectButton onClick={onProConnectSignIn} />
        </div>
      </div>
    </div>
  )
}
