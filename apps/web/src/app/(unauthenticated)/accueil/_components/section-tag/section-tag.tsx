import { Tag } from '@codegouvfr/react-dsfr/Tag'
import type { ReactNode } from 'react'
import styles from './section-tag.module.css'

/** Étiquette bleue qui coiffe le titre de chaque rubrique de la page d'accueil. */
export const SectionTag = ({ children }: { children: ReactNode }) => <Tag className={styles.tag}>{children}</Tag>
