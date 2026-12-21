import type { Metadata } from 'next'
import { getSession } from '~/lib/auth/server'
import { SectionAccess } from './_components/section-access/section-access'
import { SectionBenefits } from './_components/section-benefits/section-benefits'
import { SectionFaq } from './_components/section-faq/section-faq'
import { SectionHero } from './_components/section-hero/section-hero'
import { SectionNewsletter } from './_components/section-newsletter/section-newsletter'
import { SectionServices } from './_components/section-services/section-services'
import { SectionStatistics } from './_components/section-statistics/section-statistics'
import { SectionSteps } from './_components/section-steps/section-steps'
import { SectionTestimonials } from './_components/section-testimonials/section-testimonials'

export const metadata: Metadata = {
  title: 'Accueil Otelo',
  description:
    "Outil gratuit du ministère de la Transition écologique et du Cerema pour estimer les besoins en logements de votre territoire et construire les scénarios adaptés à vos documents d'urbanisme (SCoT, PLH, PLUi).",
}

export const dynamic = 'force-dynamic'

export default async function AccueilPage() {
  const session = await getSession()

  return (
    <>
      <SectionHero session={session} />
      <SectionStatistics />
      <SectionBenefits />
      <SectionSteps />
      <SectionTestimonials />
      <SectionAccess session={session} />
      <SectionServices />
      <SectionFaq />
      <SectionNewsletter />
    </>
  )
}
