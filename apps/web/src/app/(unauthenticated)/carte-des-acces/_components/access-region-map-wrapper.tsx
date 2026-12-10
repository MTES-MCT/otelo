'use client'

import dynamic from 'next/dynamic'
import type { AccessRegionMapProps } from './access-region-map'

const AccessRegionMap = dynamic(() => import('./access-region-map').then((mod) => mod.AccessRegionMap), {
  ssr: false,
  loading: () => (
    <div className="fr-flex fr-align-items-center fr-justify-content-center" style={{ height: '520px' }}>
      Chargement de la carte…
    </div>
  ),
})

export function AccessRegionMapWrapper(props: AccessRegionMapProps) {
  return <AccessRegionMap {...props} />
}
