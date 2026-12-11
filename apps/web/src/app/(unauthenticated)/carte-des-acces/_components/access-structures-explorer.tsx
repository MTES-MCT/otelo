'use client'

import { fr } from '@codegouvfr/react-dsfr'
import Button from '@codegouvfr/react-dsfr/Button'
import Input from '@codegouvfr/react-dsfr/Input'
import Select from '@codegouvfr/react-dsfr/SelectNext'
import { Table } from '@codegouvfr/react-dsfr/Table'
import { ACCESS_STRUCTURE_NATURES, type TAccessStructureNature, type TPublicAccessStructure } from '@otelo/shared'
import { useMemo, useState } from 'react'
import styles from '../carte-des-acces.module.css'
import { AccessRegionMapWrapper } from './access-region-map-wrapper'
import { NATURE_LABELS, REGION_NAMES, regionName, searchable } from './format'

const PAGE_SIZE = 50

type AccessStructuresExplorerProps = {
  structures: TPublicAccessStructure[]
}

/** Carte des régions et liste filtrable des structures autorisées ; la carte et la liste réglée sur une région se répondent. */
export function AccessStructuresExplorer({ structures }: AccessStructuresExplorerProps) {
  const [query, setQuery] = useState('')
  const [region, setRegion] = useState<string | null>(null)
  const [nature, setNature] = useState<TAccessStructureNature | null>(null)
  const [limit, setLimit] = useState(PAGE_SIZE)

  const indexed = useMemo(() => structures.map((structure) => ({ structure, key: searchable(structure.name) })), [structures])

  // Filtres nom et nature, sans la région : la carte et le sélecteur de région reflètent ces filtres pour toutes les régions.
  const matching = useMemo(() => {
    const terms = searchable(query).split(' ').filter(Boolean)
    return indexed
      .filter(({ structure, key }) => (!nature || structure.nature === nature) && terms.every((term) => key.includes(term)))
      .map(({ structure }) => structure)
  }, [indexed, query, nature])

  const countsByRegion = useMemo(() => {
    const counts = new Map<string, number>()
    for (const { regionCode } of matching) {
      if (regionCode) counts.set(regionCode, (counts.get(regionCode) ?? 0) + 1)
    }
    return counts
  }, [matching])

  const filtered = useMemo(() => (region ? matching.filter((structure) => structure.regionCode === region) : matching), [matching, region])

  const selectRegion = (code: string | null) => {
    setRegion(code)
    setLimit(PAGE_SIZE)
  }

  const hasFilters = query !== '' || region !== null || nature !== null

  return (
    <>
      <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters', 'fr-mb-4w')}>
        <div className={fr.cx('fr-col-12', 'fr-col-lg-7')}>
          <div className={styles.mapContainer}>
            <AccessRegionMapWrapper countsByRegion={countsByRegion} selectedRegion={region} onSelectRegion={selectRegion} />
          </div>
          <p className={fr.cx('fr-text--xs', 'fr-mt-1w', 'fr-mb-0')}>
            Plus le bleu est foncé, plus la région compte de structures autorisées. Cliquez sur une région pour filtrer la liste.
          </p>
        </div>
        <div className={fr.cx('fr-col-12', 'fr-col-lg-5')}>
          <h2 className={fr.cx('fr-h4')}>Rechercher votre structure</h2>
          <Input
            label="Nom de la structure"
            hintText="Nom complet ou sigle : « DDT », « agence d'urbanisme », nom de l'intercommunalité…"
            iconId="fr-icon-search-line"
            nativeInputProps={{
              type: 'search',
              value: query,
              onChange: (event) => {
                setQuery(event.target.value)
                setLimit(PAGE_SIZE)
              },
            }}
          />
          <Select
            label="Région"
            nativeSelectProps={{ value: region ?? '', onChange: (event) => selectRegion(event.target.value || null) }}
            options={[
              { value: '', label: 'Toutes les régions' },
              ...Object.entries(REGION_NAMES)
                .sort(([, a], [, b]) => a.localeCompare(b, 'fr'))
                .map(([code, name]) => ({ value: code, label: `${name} (${countsByRegion.get(code) ?? 0})` })),
            ]}
          />
          <Select
            label="Nature de la structure"
            nativeSelectProps={{
              value: nature ?? '',
              onChange: (event) => {
                setNature((event.target.value || null) as TAccessStructureNature | null)
                setLimit(PAGE_SIZE)
              },
            }}
            options={[
              { value: '', label: 'Toutes les natures' },
              ...ACCESS_STRUCTURE_NATURES.map((value) => ({ value, label: NATURE_LABELS[value] })),
            ]}
          />
          {hasFilters && (
            <Button
              priority="tertiary no outline"
              size="small"
              iconId="fr-icon-close-circle-line"
              onClick={() => {
                setQuery('')
                selectRegion(null)
                setNature(null)
              }}
            >
              Effacer les filtres
            </Button>
          )}
        </div>
      </div>

      <section aria-labelledby="structures-title">
        <h2 id="structures-title" className={fr.cx('fr-h5')} aria-live="polite">
          {filtered.length === 0
            ? 'Aucune structure trouvée'
            : `${filtered.length} ${filtered.length > 1 ? 'structures autorisées' : 'structure autorisée'}${region ? ` en ${regionName(region)}` : ''}`}
        </h2>
        {filtered.length === 0 ? (
          <p>
            Votre structure n'a peut-être pas encore d'accès, ou sa demande a été saisie sous un autre nom : essayez le sigle ou le nom
            complet, ou retirez un filtre.
          </p>
        ) : (
          <>
            <Table
              className={styles.table}
              caption="Structures autorisées à utiliser Otelo"
              noCaption
              headers={['Structure', 'Nature', 'Région']}
              data={filtered
                .slice(0, limit)
                .map((structure) => [structure.name, NATURE_LABELS[structure.nature], regionName(structure.regionCode)])}
              bordered
              fixed
            />
            {filtered.length > limit && (
              <Button priority="secondary" onClick={() => setLimit((current) => current + PAGE_SIZE)}>
                Afficher plus ({filtered.length - limit} restantes)
              </Button>
            )}
          </>
        )}
      </section>
    </>
  )
}
