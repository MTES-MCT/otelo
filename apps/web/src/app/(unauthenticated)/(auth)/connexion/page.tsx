import { fr } from '@codegouvfr/react-dsfr'
import { Metadata } from 'next'
import { AccessStepsBlock } from '~/components/access/access-steps-block'
import { EmailVerificationToast } from '~/components/auth/email-verification-toast'
import { LoginForm } from '~/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Connexion Otelo',
  description: 'Connexion à Otelo.',
}

const firstValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export default async function PageConnexion({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { verified, error } = await searchParams

  return (
    <div className="fr-container">
      <div className="fr-py-md-6w">
        <EmailVerificationToast verified={firstValue(verified)} error={firstValue(error)} />
        <LoginForm />
        <AccessStepsBlock
          title="Première visite ? Accéder à Otelo en 3 étapes"
          showSignUp
          trackingAction="encart acces connexion"
          framed
          className={fr.cx('fr-mt-8w')}
        >
          La création d'un compte ne suffit pas : l'accès doit être validé par le ministère de la Transition écologique, sur demande déposée
          via Démarches Simplifiées.
        </AccessStepsBlock>
      </div>
    </div>
  )
}
