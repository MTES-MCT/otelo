import type { Metadata } from 'next'
import { getSession } from '~/lib/auth/server'
import { SectionAccess } from './_components/section-access/section-access'
import { SectionAcquisition } from './_components/section-acquisition/section-acquisition'
import { SectionContact } from './_components/section-contact/section-contact'
import { SectionHero } from './_components/section-hero/section-hero'
import { SectionServices } from './_components/section-services/section-services'
import { SectionStatistics } from './_components/section-statistics/section-statistics'

export const metadata: Metadata = {
  title: 'Accueil Otelo',
}

export const dynamic = 'force-dynamic'

export default async function AccueilPage() {
  const session = await getSession()

  return (
    <>
      <SectionHero session={session} />
      <SectionAccess session={session} />
      <SectionAcquisition />
      <SectionServices />
      <SectionStatistics />
      <SectionContact />
    </>
  )
}
