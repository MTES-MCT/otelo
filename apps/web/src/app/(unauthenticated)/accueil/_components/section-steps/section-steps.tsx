import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import { SectionTag } from '../section-tag/section-tag'
import styles from './section-steps.module.css'

const STEPS = [
  {
    title: 'Choisissez votre territoire',
    desc: "Sélectionnez l'EPCI ou le périmètre d'étude correspondant à votre document d'urbanisme.",
  },
  {
    title: 'Paramétrez vos hypothèses',
    desc: 'Projection démographique, résorption du mal-logement, évolution de la vacance : ajustez chaque paramètre.',
  },
  {
    title: 'Obtenez vos besoins en logements',
    desc: 'Consultez les résultats, comparez plusieurs scénarios et partagez-les avec vos partenaires.',
  },
]

export const SectionSteps = () => (
  <section className={classNames(fr.cx('fr-py-20v'), styles.section)}>
    <div className={fr.cx('fr-container')}>
      <SectionTag>En pratique</SectionTag>
      <h2 className={fr.cx('fr-mt-2w', 'fr-mb-5w')}>Un scénario en trois étapes</h2>
      <ol className={classNames(fr.cx('fr-grid-row', 'fr-grid-row--gutters'), styles.steps)}>
        {STEPS.map((step, index) => (
          <li key={step.title} className={fr.cx('fr-col-12', 'fr-col-md-4')}>
            <span className={styles.stepNumber} aria-hidden="true">
              {index + 1}
            </span>
            <h3 className={fr.cx('fr-h5', 'fr-mt-2w', 'fr-mb-1w')}>{step.title}</h3>
            <p className={fr.cx('fr-mb-0')}>{step.desc}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
)
