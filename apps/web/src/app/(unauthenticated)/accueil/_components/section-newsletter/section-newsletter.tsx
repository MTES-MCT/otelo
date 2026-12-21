import { Follow } from '@codegouvfr/react-dsfr/Follow'
import { NEWSLETTER_URL } from '~/utils/resources'

export const SectionNewsletter = () => (
  <Follow
    newsletter={{
      title: 'Newsletter',
      desc: "Suivez l'actualité d'Otelo : nouvelles fonctionnalités, données mises à jour, prochains webinaires.",
      buttonProps: {
        children: "S'abonner",
        linkProps: { href: NEWSLETTER_URL, target: '_blank', rel: 'noreferrer' },
      },
    }}
  />
)
