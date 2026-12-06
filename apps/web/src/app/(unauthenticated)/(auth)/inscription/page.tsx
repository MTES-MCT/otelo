import { fr } from '@codegouvfr/react-dsfr'
import { Metadata } from 'next'
import { AccessRequestButtons } from '~/components/access/access-request-buttons'
import { AccessSteps } from '~/components/access/access-steps'
import { SignUpForm } from '~/components/auth/sign-up-form'

export const metadata: Metadata = {
  title: "S'inscrire sur Otelo",
  description: 'Créez votre compte sur Otelo pour accéder à toutes les fonctionnalités.',
}

export default function PageInscription() {
  return (
    <div className="fr-container">
      <div className="fr-py-md-6w">
        <div className={fr.cx('fr-callout', 'fr-mb-6w')}>
          <p className={fr.cx('fr-callout__title', 'fr-mb-2w')}>Accéder à Otelo en 3 étapes</p>
          <p className={fr.cx('fr-callout__text', 'fr-mb-4w')}>
            La création d'un compte ne suffit pas : l'accès doit être validé par le ministère de la Transition écologique, sur demande
            déposée via Démarches Simplifiées. Vous pouvez déposer votre demande dès maintenant, en parallèle de la création de votre
            compte.
          </p>
          <AccessSteps stepTitleAs="p" />
          <AccessRequestButtons showSignUp={false} trackingAction="encart acces inscription" />
        </div>
        <SignUpForm />
      </div>
    </div>
  )
}
