import { fr } from '@codegouvfr/react-dsfr'
import { Quote } from '@codegouvfr/react-dsfr/Quote'
import { Tag } from '@codegouvfr/react-dsfr/Tag'
import { TESTIMONIALS } from '~/constants/testimonials'

export const SectionTestimonials = () => {
  if (TESTIMONIALS.length === 0) {
    return null
  }

  return (
    <section className={fr.cx('fr-container', 'fr-py-20v')}>
      <Tag>Témoignages</Tag>
      <h2 className={fr.cx('fr-mt-2w', 'fr-mb-5w')}>Ce qu'en disent les utilisateurs</h2>
      <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters')}>
        {TESTIMONIALS.map((testimonial) => (
          <div key={testimonial.quote} className={fr.cx('fr-col-12', 'fr-col-md-4')}>
            <Quote text={testimonial.quote} author={testimonial.author} source={<li>{testimonial.organization}</li>} size="medium" />
          </div>
        ))}
      </div>
    </section>
  )
}
