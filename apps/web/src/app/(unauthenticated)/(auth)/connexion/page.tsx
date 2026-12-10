import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import { Metadata } from 'next'
import accessStyles from '~/components/access/access.module.css'
import { AccessHowTo } from '~/components/access/access-how-to'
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
        <div className={classNames(accessStyles.framed, fr.cx('fr-mt-8w'))}>
          <AccessHowTo title="Première visite ? Comment accéder à Otelo" titleAs="h2" showSignUp trackingAction="encart acces connexion" />
        </div>
      </div>
    </div>
  )
}
