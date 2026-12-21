import { fr } from '@codegouvfr/react-dsfr'
import Binders from '@codegouvfr/react-dsfr/picto/Binders'
import Contract from '@codegouvfr/react-dsfr/picto/Contract'
import DataVisualization from '@codegouvfr/react-dsfr/picto/DataVisualization'
import HumanCooperation from '@codegouvfr/react-dsfr/picto/HumanCooperation'
import { Tile } from '@codegouvfr/react-dsfr/Tile'
import { SectionTag } from '../section-tag/section-tag'

const BENEFITS = [
  {
    title: 'Méthodologie de référence',
    desc: 'Une méthode nationale co-construite par la DGALN du ministère de la Transition écologique et le Cerema.',
    pictogram: <Contract />,
  },
  {
    title: "Données prêtes à l'emploi",
    desc: 'Des millions de données territoriales analysées automatiquement : démographie, mal-logement, vacance.',
    pictogram: <Binders />,
  },
  {
    title: 'Scénarios sur mesure',
    desc: "Des scénarios de besoins en logements adaptés à votre territoire et à vos documents d'urbanisme.",
    pictogram: <DataVisualization />,
  },
  {
    title: 'Accompagnement',
    desc: "Webinaires de formation, guide d'utilisation et ressources sur le mal-logement, la sobriété foncière et la vacance.",
    pictogram: <HumanCooperation />,
  },
]

export const SectionBenefits = () => (
  <section className={fr.cx('fr-container', 'fr-py-20v')}>
    <SectionTag>Avantages</SectionTag>
    <h2 className={fr.cx('fr-mt-2w', 'fr-mb-5w')}>Ce qu'Otelo vous apporte</h2>
    <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters')}>
      {BENEFITS.map((benefit) => (
        <div key={benefit.title} className={fr.cx('fr-col-12', 'fr-col-md-6', 'fr-col-lg-3')}>
          <Tile title={benefit.title} titleAs="h3" desc={benefit.desc} pictogram={benefit.pictogram} orientation="vertical" />
        </div>
      ))}
    </div>
  </section>
)
