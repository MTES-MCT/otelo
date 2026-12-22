import { redirect } from 'next/navigation'

/** Adresse de retour déclarée auprès de ProConnect (`post_logout_redirect_uri`) : elle doit rester stable. */
export default function Deconnexion() {
  redirect('/accueil')
}
