import { fr } from '@codegouvfr/react-dsfr'
import classNames from 'classnames'
import Link from 'next/link'
import { SURVEY_INFLUENCED_DOCUMENTS } from '~/constants/survey-statistics'
import { getPublicStatistics } from '~/server-only/statistics/get-public-statistics'
import { formatInteger, formatMonth, plural } from '~/utils/format-statistics'
import styles from './section-statistics.module.css'

type StatItemProps = {
  value: number
  singular: string
  pluralForm: string
}

function StatItem({ value, singular, pluralForm }: StatItemProps) {
  return (
    <div className={fr.cx('fr-col-12', 'fr-col-md-4')}>
      <div className={styles.statValue}>{formatInteger(value)}</div>
      <p className={classNames(fr.cx('fr-text--bold', 'fr-mt-1w', 'fr-mb-0'), styles.statDescription)}>
        {plural(value, singular, pluralForm)}
      </p>
    </div>
  )
}

export async function SectionStatistics() {
  const statistics = await getPublicStatistics()
  const keyFigures = statistics?.keyFigures

  return (
    <section className={classNames(fr.cx('fr-py-14v'), styles.statisticsSection)}>
      <div className={fr.cx('fr-container')}>
        <h2 className={classNames(fr.cx('fr-h3', 'fr-mb-4w'), styles.statisticsTitle)}>Une solution qui fait ses preuves</h2>

        <div className={fr.cx('fr-grid-row', 'fr-grid-row--gutters')}>
          <div className={fr.cx('fr-col-12', keyFigures ? 'fr-col-md-4' : 'fr-col-md-6')}>
            <div className={styles.statValue}>{SURVEY_INFLUENCED_DOCUMENTS.value}</div>
            <p className={classNames(fr.cx('fr-text--bold', 'fr-mt-1w', 'fr-mb-0'), styles.statDescription)}>
              {plural(SURVEY_INFLUENCED_DOCUMENTS.value, "document d'urbanisme influencé", "documents d'urbanisme influencés")} depuis{' '}
              {formatMonth(SURVEY_INFLUENCED_DOCUMENTS.since)}
            </p>
            <p className={classNames(fr.cx('fr-text--sm', 'fr-mt-1v', 'fr-mb-0'), styles.statSource)}>
              ({SURVEY_INFLUENCED_DOCUMENTS.source})
            </p>
          </div>

          {keyFigures && (
            <>
              <StatItem
                value={keyFigures.engagedLocalAuthorityAccounts}
                singular="collectivité utilisatrice"
                pluralForm="collectivités utilisatrices"
              />
              <StatItem value={keyFigures.epcisWithSimulation} singular="EPCI étudié avec Otelo" pluralForm="EPCI étudiés avec Otelo" />
            </>
          )}
        </div>

        <p className={fr.cx('fr-mt-4w', 'fr-mb-0')}>
          <Link href="/statistiques" className={classNames(fr.cx('fr-link'), styles.link)}>
            Voir plus de statistiques
          </Link>
        </p>
      </div>
    </section>
  )
}
