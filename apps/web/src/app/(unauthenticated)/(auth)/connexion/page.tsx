import { Metadata } from 'next'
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
      </div>
    </div>
  )
}
