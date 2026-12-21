'use client'

import { fr } from '@codegouvfr/react-dsfr'
import { Button } from '@codegouvfr/react-dsfr/Button'
import { SegmentedControl } from '@codegouvfr/react-dsfr/SegmentedControl'
import classNames from 'classnames'
import { useState } from 'react'
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatInteger } from '~/utils/format-statistics'
import styles from './section-hero.module.css'

/** Dimension utilisée au rendu serveur, avant la mesure du conteneur. */
const CHART_DIMENSION = { width: 400, height: 224 }

const COLOR_ACTIVE = '#000091'
const COLOR_IDLE = '#CACAFB'
const COLOR_SECONDARY = '#6A6AF4'
const COLOR_TERTIARY = '#A558A0'

/** Jeu de données d'illustration : il ne correspond à aucun territoire réel. */
const SCENARIOS = [
  { label: 'Basse', factor: 0.82 },
  { label: 'Centrale', factor: 1 },
  { label: 'Haute', factor: 1.18 },
] as const

const FIRST_YEAR = 2025
const ANNUAL_NEEDS = [520, 560, 590, 610, 580, 540, 490, 450]
const DEMOGRAPHIC_NEEDS = 3100
const BAD_HOUSING_NEEDS = 820
const SECONDARY_AND_VACANT_NEEDS = 360

const BAD_HOUSING = [
  { label: 'Hébergés', value: 310 },
  { label: 'Inadéquation financière', value: 220 },
  { label: 'Mauvaise qualité', value: 140 },
  { label: 'Inadéquation physique', value: 100 },
  { label: 'Sans logement', value: 50 },
]

const SLIDES = ['Besoins annuels en logements', "D'où viennent les besoins ?", 'Résorption du mal-logement'] as const

type Row = { label: string; value: number; color?: string }

const TOOLTIP_CURSOR = { fill: 'rgba(0, 0, 145, 0.06)' }
const TOOLTIP_LABEL_STYLE = { fontWeight: 700 }

const HorizontalBars = ({ rows, unit, tall = false }: { rows: Row[]; unit: string; tall?: boolean }) => (
  <>
    <div className={classNames(styles.chart, tall && styles.chartTall)} aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%" initialDimension={CHART_DIMENSION}>
        <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 56, bottom: 0, left: 0 }}>
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="label" width={170} tick={{ fontSize: 13 }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={TOOLTIP_CURSOR}
            labelStyle={TOOLTIP_LABEL_STYLE}
            formatter={(value) => [`${formatInteger(Number(value))} ${unit}`, null]}
            separator=""
          />
          <Bar dataKey="value" barSize={14} isAnimationActive={false}>
            {rows.map((row) => (
              <Cell key={row.label} fill={row.color ?? COLOR_ACTIVE} />
            ))}
            <LabelList dataKey="value" position="right" formatter={(value) => formatInteger(Number(value))} fontSize={13} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
    <ul className={fr.cx('fr-sr-only')}>
      {rows.map((row) => (
        <li key={row.label}>
          {row.label} : {formatInteger(row.value)}
        </li>
      ))}
    </ul>
  </>
)

/** Aperçu interactif de la page de résultats d'un scénario, à partir de données d'illustration. */
export const ResultsPreview = () => {
  const [slide, setSlide] = useState(0)
  const [scenario, setScenario] = useState(1)
  const [activeYear, setActiveYear] = useState(3)

  const { factor } = SCENARIOS[scenario]
  const annual = ANNUAL_NEEDS.map((value, index) => ({ year: FIRST_YEAR + index, value: Math.round(value * factor) }))
  const origins: Row[] = [
    { label: 'Évolution démographique', value: Math.round(DEMOGRAPHIC_NEEDS * factor), color: COLOR_ACTIVE },
    { label: 'Résorption du mal-logement', value: BAD_HOUSING_NEEDS, color: COLOR_SECONDARY },
    { label: 'Résidences secondaires et vacance', value: Math.round(SECONDARY_AND_VACANT_NEEDS * factor), color: COLOR_TERTIARY },
  ]
  const total = origins.reduce((sum, row) => sum + row.value, 0)

  return (
    <section className={styles.preview} aria-roledescription="carrousel" aria-label="Aperçu de la page de résultats">
      <div className={classNames(fr.cx('fr-mb-2w'), styles.previewHeader)}>
        <p className={classNames(fr.cx('fr-text--xs', 'fr-mb-0'), 'fr-text-mention--grey', styles.previewLabel)}>
          Aperçu de la page de résultats
        </p>
        <p className={classNames(fr.cx('fr-text--xs', 'fr-mb-0'), 'fr-text-mention--grey')}>Exemple illustratif</p>
      </div>

      <div className={styles.slide} aria-live="polite">
        {/* Le mal-logement ne dépend pas du scénario démographique : le sélecteur disparaît et le graphique occupe sa place. */}
        {slide !== 2 && (
          <SegmentedControl
            small
            className={fr.cx('fr-mb-3w')}
            legend="Scénario démographique"
            segments={[
              { label: SCENARIOS[0].label, nativeInputProps: { checked: scenario === 0, onChange: () => setScenario(0) } },
              { label: SCENARIOS[1].label, nativeInputProps: { checked: scenario === 1, onChange: () => setScenario(1) } },
              { label: SCENARIOS[2].label, nativeInputProps: { checked: scenario === 2, onChange: () => setScenario(2) } },
            ]}
          />
        )}
        <p className={fr.cx('fr-h6', 'fr-mb-1v')}>{SLIDES[slide]}</p>
        {slide === 0 && (
          <>
            <p className={fr.cx('fr-text--sm', 'fr-mb-2w')}>
              En {annual[activeYear].year} : <strong>{formatInteger(annual[activeYear].value)} logements</strong> à produire — survolez une
              année.
            </p>
            <div className={styles.chart} aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%" initialDimension={CHART_DIMENSION}>
                <BarChart data={annual} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} tickLine={false} />
                  <YAxis hide domain={[0, Math.max(...ANNUAL_NEEDS) * 1.2]} />
                  <Tooltip
                    cursor={TOOLTIP_CURSOR}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                    formatter={(value) => [`${formatInteger(Number(value))} logements`, null]}
                    separator=""
                  />
                  <Bar
                    dataKey="value"
                    isAnimationActive={false}
                    cursor="pointer"
                    onMouseEnter={(_, index) => setActiveYear(index)}
                    onClick={(_, index) => setActiveYear(index)}
                  >
                    {annual.map((row, index) => (
                      <Cell key={row.year} fill={index === activeYear ? COLOR_ACTIVE : COLOR_IDLE} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <ul className={fr.cx('fr-sr-only')}>
              {annual.map((row) => (
                <li key={row.year}>
                  {row.year} : {formatInteger(row.value)} logements
                </li>
              ))}
            </ul>
          </>
        )}
        {slide === 1 && (
          <>
            <p className={fr.cx('fr-text--sm', 'fr-mb-2w')}>
              <strong className={styles.total}>{formatInteger(total)}</strong> logements sur la période du scénario
            </p>
            <HorizontalBars rows={origins} unit="logements" />
          </>
        )}
        {slide === 2 && (
          <>
            <p className={fr.cx('fr-text--sm', 'fr-mb-2w')}>Ménages concernés, par situation</p>
            <HorizontalBars rows={BAD_HOUSING} unit="ménages" tall />
          </>
        )}
      </div>

      <div className={classNames(fr.cx('fr-mt-2w', 'fr-pt-2w'), styles.controls)}>
        <Button
          priority="tertiary"
          iconId="fr-icon-arrow-left-s-line"
          title="Aperçu précédent"
          onClick={() => setSlide((slide + SLIDES.length - 1) % SLIDES.length)}
        />
        <div className={styles.dots}>
          {SLIDES.map((title, index) => (
            <button
              key={title}
              type="button"
              className={styles.dot}
              aria-label={`Aperçu ${index + 1} sur ${SLIDES.length} : ${title}`}
              aria-current={index === slide}
              onClick={() => setSlide(index)}
            />
          ))}
        </div>
        <Button
          priority="tertiary"
          iconId="fr-icon-arrow-right-s-line"
          title="Aperçu suivant"
          onClick={() => setSlide((slide + 1) % SLIDES.length)}
        />
      </div>
    </section>
  )
}
