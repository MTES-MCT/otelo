import { fr } from '@codegouvfr/react-dsfr'
import { Accordion } from '@codegouvfr/react-dsfr/Accordion'
import { ButtonsGroup } from '@codegouvfr/react-dsfr/ButtonsGroup'
import classNames from 'classnames'
import { SectionTag } from '../section-tag/section-tag'
import styles from './section-faq.module.css'

const QUESTIONS = [
  {
    label: "Qu'est-ce qu'Otelo ?",
    answer:
      "Otelo est un outil numérique développé par la DGALN (Direction Générale de l'Aménagement, du Logement et de la Nature) et le Cerema. Il aide les collectivités à estimer précisément leurs besoins en logement.",
  },
  {
    label: 'Qui peut utiliser Otelo ?',
    answer: "Les collectivités territoriales, les services de l'État (DDT, DREAL…) et les organismes publics et parapublics.",
  },
  {
    label: 'Quelles données utilise Otelo ?',
    answer:
      "Otelo intègre notamment les données de l'INSEE (recensement de la population, projections démographiques Omphale) et des sources fiscales.",
  },
  {
    label: 'Sur quelle période Otelo projette-t-il les besoins ?',
    answer: "Jusqu'en 2050, avec des scénarios entièrement paramétrables selon vos spécificités locales.",
  },
  {
    label: 'Existe-t-il une formation pour utiliser Otelo ?',
    answer:
      "Oui : des webinaires gratuits sur inscription, des guides méthodologiques et tutoriels en ligne, et des permanences d'accompagnement pour vos questions spécifiques.",
  },
]

export const SectionFaq = () => (
  <section className={classNames(fr.cx('fr-py-20v'), styles.section)}>
    <div className={fr.cx('fr-container')}>
      <SectionTag>Questions fréquentes</SectionTag>
      <h2 className={fr.cx('fr-mt-2w', 'fr-mb-5w')}>Vous vous demandez peut-être…</h2>
      <div className={fr.cx('fr-grid-row')}>
        <div className={fr.cx('fr-col-12', 'fr-col-lg-8')}>
          <div className={classNames(fr.cx('fr-accordions-group', 'fr-mb-5w'), styles.accordions)}>
            {QUESTIONS.map((question) => (
              <Accordion key={question.label} label={question.label} titleAs="h3">
                <p className={fr.cx('fr-mb-0')}>{question.answer}</p>
              </Accordion>
            ))}
          </div>
          <ButtonsGroup
            inlineLayoutWhen="sm and up"
            buttons={[
              { children: 'Voir toutes les questions', priority: 'secondary', linkProps: { href: '/faq' } },
              { children: 'Nous contacter', priority: 'tertiary', linkProps: { href: '/contact' } },
            ]}
          />
        </div>
      </div>
    </div>
  </section>
)
