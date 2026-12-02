'use client'

import schemaMethodologie from '@assets/img/onboarding/schema-methodologie-otelo.svg'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen'
import Image from 'next/image'
import { usePathname, useSearchParams } from 'next/navigation'
import { parseAsString, useQueryState } from 'nuqs'
import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '~/lib/tracking'
import { settleWelcome } from './tutorial-progress'
import { useTutorialRequirement } from './use-tutorial-requirement'
import { OTELO_INTRO } from './welcome-content'
import styles from './welcome-modal.module.css'

/** Première étape de la création : c'est là que l'utilisateur entre dans le paramétrage. */
const CREATION_FIRST_STEP_PATH = '/simulation/choix-du-territoire'

/** Le DSFR instrumente le dialogue après coup : la première tentative d'ouverture peut tomber trop tôt. */
const OPEN_RETRY_MS = 100
const OPEN_TIMEOUT_MS = 3_000

const WelcomeModal = createModal({ id: 'otelo-welcome-modal', isOpenedByDefault: false })

/**
 * Présentation d'Otelo à la première arrivée sur la création de simulation, et porte
 * d'entrée du didacticiel.
 *
 * Le didacticiel était jusqu'ici entièrement opt-in : rien ne s'ouvrait sans clic sur le
 * bouton d'aide, et les tests utilisateurs ne portaient donc jamais dessus. Cette modale
 * fait entrer le nouvel arrivant dans le parcours plutôt que d'attendre qu'il le demande.
 *
 * Affichée sur la première étape plutôt que sur le tableau de bord : la présentation
 * annonce ce que l'utilisateur va faire, elle vaut donc au moment où il commence. « Commencer »
 * lance le didacticiel sur place, via le même `?tuto=1` que lit `TutorialButton`.
 *
 * Elle est indépendante de la modale de type d'organisation : elle ne consulte ni le
 * type de la session, ni `?selectType`. Les deux peuvent donc se présenter au même passage, et c'est
 * assumé — faire dépendre la présentation du profil la rendait invisible dès que la
 * session tardait ou que le type manquait.
 *
 * La présentation revient jusqu'à ce que le compte l'ait vue (`users.welcome_seen_at`, donc
 * quel que soit le navigateur). Tant que le didacticiel est obligatoire, « Plus tard »
 * disparaît, et sa fermeture, quelle qu'elle soit, libère les bulles imposées par
 * `MandatoryCreationTutorial`.
 */
export function OteloWelcomeModal() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, setTuto] = useQueryState('tuto', parseAsString)
  const { isPending, isRequired, isWelcomeDue, markWelcomeSeen, userId } = useTutorialRequirement()
  const isMandatory = isRequired && !!userId
  // Lu dans les rappels du DSFR, qui peuvent garder la fermeture du premier rendu.
  const latestRef = useRef({ isWelcomeDue, markWelcomeSeen, userId })
  latestRef.current = { isWelcomeDue, markWelcomeSeen, userId }
  const [isMounted, setIsMounted] = useState(false)
  // Une fois la présentation réellement affichée, elle ne doit plus se rouvrir : sans ce
  // drapeau, la fermeture repasserait `isOpen` à `false` et relancerait les tentatives.
  const hasBeenDisclosedRef = useRef(false)

  const isOpen = useIsModalOpen(WelcomeModal, {
    onDisclose: () => {
      hasBeenDisclosedRef.current = true
      // Marqué à l'affichage effectif, pas à l'intention : si le DSFR n'a pas réussi à
      // ouvrir le dialogue, la présentation doit rester due au prochain passage. Les bulles
      // attendent de toute façon que le dialogue se ferme pour partir.
      const { isWelcomeDue: isDue, markWelcomeSeen: markSeen, userId: currentUserId } = latestRef.current
      if (!currentUserId || !isDue) return
      settleWelcome(currentUserId)
      void markSeen()
    },
  })

  // Échappatoire de recette : rejoue la présentation sans toucher à la base.
  const isForced = searchParams.get('bienvenue') !== null

  useEffect(() => {
    // Le caractère obligatoire dépend de la session : on attend de le connaître.
    if (pathname !== CREATION_FIRST_STEP_PATH || isPending) {
      return
    }

    if (!isWelcomeDue && !isForced) {
      return
    }

    setIsMounted(true)
  }, [pathname, isForced, isPending, isWelcomeDue])

  useEffect(() => {
    if (!isMounted || isOpen || hasBeenDisclosedRef.current) {
      return
    }

    const attempt = () => {
      try {
        WelcomeModal.open()
      } catch {
        // `window.dsfr` n'a pas encore pris le dialogue en charge : on retentera.
      }
    }

    attempt()
    const deadline = Date.now() + OPEN_TIMEOUT_MS
    const timer = setInterval(() => {
      if (Date.now() > deadline) {
        clearInterval(timer)
        // Le dialogue n'a jamais pu s'ouvrir : le didacticiel imposé ne doit pas l'attendre
        // indéfiniment, mais la présentation reste due au prochain passage.
        if (userId) settleWelcome(userId)
        return
      }
      attempt()
    }, OPEN_RETRY_MS)

    return () => clearInterval(timer)
  }, [isMounted, isOpen, userId])

  if (!isMounted) {
    return null
  }

  return (
    <WelcomeModal.Component
      title={OTELO_INTRO.title}
      size="large"
      className={styles.modal}
      buttons={
        isMandatory
          ? [
              {
                priority: 'primary',
                children: OTELO_INTRO.startLabel,
                iconId: 'fr-icon-arrow-right-line',
                iconPosition: 'right',
                // Les bulles partent d'elles-mêmes à la fermeture : `?tuto=1` en lancerait un second jeu.
                onClick: () => trackEvent({ action: 'presentation otelo', category: 'Aide', name: 'commencer (obligatoire)' }),
              },
            ]
          : [
              {
                priority: 'secondary',
                children: OTELO_INTRO.laterLabel,
                onClick: () => trackEvent({ action: 'presentation otelo', category: 'Aide', name: 'plus tard' }),
              },
              {
                priority: 'primary',
                children: OTELO_INTRO.startLabel,
                iconId: 'fr-icon-arrow-right-line',
                iconPosition: 'right',
                onClick: () => {
                  trackEvent({ action: 'presentation otelo', category: 'Aide', name: 'commencer' })
                  void setTuto('1')
                },
              },
            ]
      }
    >
      {/* Fragments HTML écrits dans `welcome-content.ts`, jamais reçus de l'extérieur. */}
      <section className={styles.scenario}>
        <h2 className="fr-h6 fr-mb-1w">{OTELO_INTRO.scenario.title}</h2>
        <p>{OTELO_INTRO.scenario.description}</p>
        <p className={styles.result}>{OTELO_INTRO.scenario.result}</p>
        <p className="fr-mb-0">{OTELO_INTRO.scenario.note}</p>
      </section>
      <h2 className="fr-h6 fr-mb-1w">{OTELO_INTRO.methodology.title}</h2>
      <p dangerouslySetInnerHTML={{ __html: OTELO_INTRO.methodology.description }} />
      {/* Vectoriel servi tel quel : ouvert dans un onglet, il s'adapte à la fenêtre sans perte. */}
      <figure className={styles.diagram}>
        <Image src={schemaMethodologie} alt={OTELO_INTRO.methodology.diagramAlt} unoptimized />
        <figcaption>
          <a
            className="fr-link fr-link--sm"
            href={schemaMethodologie.src}
            target="_blank"
            rel="noopener noreferrer"
            title={`${OTELO_INTRO.methodology.diagramLinkLabel} - nouvelle fenêtre`}
          >
            {OTELO_INTRO.methodology.diagramLinkLabel}
          </a>
        </figcaption>
      </figure>
      <h2 className="fr-h6 fr-mb-1w">{OTELO_INTRO.resources.title}</h2>
      <ul className={styles.resources}>
        {OTELO_INTRO.resources.items.map((resource) => (
          <li key={resource.key} className={resource.key === 'guide' ? `${styles.resource} ${styles.highlighted}` : styles.resource}>
            <p className={styles.resourceTitle}>
              {resource.href ? (
                <a href={resource.href} target="_blank" rel="noopener noreferrer" title={`${resource.title} - nouvelle fenêtre`}>
                  {resource.title}
                </a>
              ) : (
                resource.title
              )}
            </p>
            <p className="fr-text--sm fr-mb-0">{resource.description}</p>
          </li>
        ))}
      </ul>
    </WelcomeModal.Component>
  )
}
