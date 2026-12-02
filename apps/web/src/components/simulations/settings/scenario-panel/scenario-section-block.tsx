'use client'

import classNames from 'classnames'
import { FC, ReactNode, useEffect, useId, useRef, useState } from 'react'
import { formatNumber } from '~/utils/format-numbers'
import styles from './scenario-panel.module.css'
import type { ScenarioRow, ScenarioSection } from './scenario-sections'

type ScenarioSectionBlockProps = {
  section: ScenarioSection
  defaultOpen: boolean
  /** Précision affichée sous le libellé d'une ligne, ex. le taux cible. */
  renderRowDetail?: (row: ScenarioRow) => ReactNode
}

/**
 * Volume arrondi, dont le fond s'éclaire brièvement quand il vient de changer.
 *
 * Le chiffre lui-même porte l'information : la couleur ne fait que guider l'œil vers ce que le
 * dernier réglage a modifié. Rien ne s'éclaire au montage, seulement sur une variation.
 */
const ValueBadge: FC<{ value: number; className: string }> = ({ value, className }) => {
  const rounded = Math.round(value)
  const previousRef = useRef(rounded)
  const [changeCount, setChangeCount] = useState(0)

  useEffect(() => {
    if (previousRef.current === rounded) return
    previousRef.current = rounded
    setChangeCount((count) => count + 1)
  }, [rounded])

  return (
    // La clé relance l'animation à chaque variation.
    <span key={changeCount} className={classNames(className, { [styles.updated]: changeCount > 0 })}>
      {formatNumber(rounded)}
    </span>
  )
}

/** Un bloc repliable de l'estimation : son total en badge, ses lignes dessous. */
export const ScenarioSectionBlock: FC<ScenarioSectionBlockProps> = ({ section, defaultOpen, renderRowDetail }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const contentId = useId()

  return (
    <div className={styles.section}>
      <button
        type="button"
        className={styles.sectionHeader}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={classNames(isOpen ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line', styles.chevron)} aria-hidden />
        <span className={styles.sectionTitle}>{section.title}</span>
        {section.total !== null && <ValueBadge value={section.total} className={styles.totalBadge} />}
      </button>
      <ul id={contentId} className={styles.rows} hidden={!isOpen}>
        {section.rows.length === 0 && (
          <li className={styles.row}>
            <span className={classNames(styles.rowLabel, 'fr-text-mention--grey')}>{section.emptyMessage}</span>
          </li>
        )}
        {section.rows.map((row) => {
          const detail = renderRowDetail?.(row)
          return (
            <li
              key={row.key}
              className={classNames(styles.row, { [styles.editing]: row.isEditing, [styles.highlighted]: row.isHighlighted })}
            >
              <span className={styles.rowLabel}>
                {row.label}
                {row.footnote && <sup aria-hidden> *</sup>}
                {row.isEditing && <span className="fr-sr-only"> (en cours de paramétrage)</span>}
                {detail && <span className={styles.rowDetail}>{detail}</span>}
                {row.note && <span className={styles.rowDetail}>{row.note}</span>}
              </span>
              <ValueBadge value={row.value} className={row.isHighlighted ? styles.totalBadge : styles.valueBadge} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
