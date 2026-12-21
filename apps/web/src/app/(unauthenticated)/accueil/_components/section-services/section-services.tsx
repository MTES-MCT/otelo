import { fr } from '@codegouvfr/react-dsfr'
import Binders from '@codegouvfr/react-dsfr/picto/Binders'
import Book from '@codegouvfr/react-dsfr/picto/Book'
import Conclusion from '@codegouvfr/react-dsfr/picto/Conclusion'
import SelfTraining from '@codegouvfr/react-dsfr/picto/SelfTraining'
import { Tile } from '@codegouvfr/react-dsfr/Tile'
import { GUIDE_URL, QUIZ_URL, WEBINAIRE_URL } from '~/utils/resources'
import { SectionTag } from '../section-tag/section-tag'

const EXTERNAL = { target: '_blank', rel: 'noreferrer' } as const

const SERVICES = [
  {
    title: 'Webinaires de formation',
    desc: "Formez-vous à l'outil Otelo grâce à nos webinaires (sur inscription).",
    pictogram: <SelfTraining />,
    linkProps: { href: WEBINAIRE_URL, ...EXTERNAL },
  },
  {
    title: "Guide d'utilisation",
    desc: 'Découvrez le détail de la méthodologie Otelo, co-construite par la DGALN du Ministère de la Transition Ecologique, et par le Cerema.',
    pictogram: <Book />,
    linkProps: { href: GUIDE_URL },
  },
  {
    title: 'Ressources',
    desc: "Mettez à jour vos connaissances sur l'urbanisme et l'habitat grâce aux ressources de nos partenaires et aux replays de nos webinaires.",
    pictogram: <Binders />,
    linkProps: { href: '/ressources' },
  },
  {
    title: 'Testez vos connaissances en urbanisme',
    desc: 'Faites le test pour faire le point avant de vous lancer.',
    pictogram: <Conclusion />,
    linkProps: { href: QUIZ_URL, ...EXTERNAL },
  },
]

export const SectionServices = () => (
  <section className={fr.cx('fr-container', 'fr-py-20v')}>
    <SectionTag>Se former</SectionTag>
    <h2 className={fr.cx('fr-mt-2w', 'fr-mb-5w')}>Les services en libre accès</h2>
    <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters')}>
      {SERVICES.map((service) => (
        <div key={service.title} className={fr.cx('fr-col-12', 'fr-col-md-6', 'fr-col-lg-3')}>
          <Tile
            title={service.title}
            titleAs="h3"
            desc={service.desc}
            pictogram={service.pictogram}
            orientation="vertical"
            enlargeLinkOrButton
            linkProps={service.linkProps}
          />
        </div>
      ))}
    </div>
  </section>
)
