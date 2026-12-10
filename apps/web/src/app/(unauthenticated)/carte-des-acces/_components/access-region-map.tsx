'use client'

import { EpciMap, type EpciStyle } from '~/components/map/epci-map'
import { regionName } from './format'

export type AccessRegionMapProps = {
  countsByRegion: Map<string, number>
  selectedRegion: string | null
  onSelectRegion: (code: string | null) => void
}

const GEOJSON_URL = '/geojson/regions.geojson'

const STYLE_SELECTED: EpciStyle = { fill: '#000091', stroke: '#E1000F', opacity: 0.8 }
const STYLE_HIGH: EpciStyle = { fill: '#000091', stroke: '#00006B', opacity: 0.6 }
const STYLE_MEDIUM: EpciStyle = { fill: '#7373FF', stroke: '#4040CC', opacity: 0.55 }
const STYLE_LOW: EpciStyle = { fill: '#C4C4F1', stroke: '#8080BB', opacity: 0.55 }

export function AccessRegionMap({ countsByRegion, selectedRegion, onSelectRegion }: AccessRegionMapProps) {
  const maxCount = Math.max(...countsByRegion.values(), 1)

  const styleFor = (code: string): EpciStyle | null => {
    if (code === selectedRegion) return STYLE_SELECTED
    const count = countsByRegion.get(code) ?? 0
    if (count === 0) return null
    const ratio = count / maxCount
    return ratio > 0.66 ? STYLE_HIGH : ratio > 0.33 ? STYLE_MEDIUM : STYLE_LOW
  }

  const tooltipFor = (code: string) => {
    const count = countsByRegion.get(code) ?? 0
    return (
      <>
        <strong>{regionName(code)}</strong>
        <br />
        <span className="fr-text--xs">
          {count === 0 ? 'Aucune structure autorisée' : `${count} ${count > 1 ? 'structures autorisées' : 'structure autorisée'}`}
        </span>
      </>
    )
  }

  return (
    <EpciMap
      geoJsonUrl={GEOJSON_URL}
      styleFor={styleFor}
      tooltipFor={tooltipFor}
      onFeatureClick={(code) => onSelectRegion(code === selectedRegion ? null : code)}
      height="520px"
    />
  )
}
