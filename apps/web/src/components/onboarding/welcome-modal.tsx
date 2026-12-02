'use client'

import schemaMethodologie from '@assets/img/onboarding/schema-methodologie-otelo.png'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { useIsModalOpen } from '@codegouvfr/react-dsfr/Modal/useIsModalOpen'
import Image from 'next/image'
import { usePathname, useSearchParams } from 'next/navigation'
import { parseAsString, useQueryState } from 'nuqs'
import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '~/lib/tracking'
import { isWelcomeDone, markWelcomeDone } from './tutorial-progress'
import { useTutorialRequirement } from './use-tutorial-requirement'
import { OTELO_INTRO } from './welcome-content'
import styles from './welcome-modal.module.css'

/** Première étape de la création : c'est là que l'utilisateur entre dans le paramétrage. */
const CREATION_FIRST_STEP_PATH = '/simulation/choix-du-territoire'

/** Le DSFR instrumente le dialogue après coup : la première tentative d'ouverture peut tomber trop tôt. */
const OPEN_RETRY_MS = 100
const OPEN_TIMEOUT_MS = 3_000

/**
 * Marqueur de « présentation déjà proposée ».
 *
 * Volontairement local plutôt qu'en base : la présentation est un dispositif de phase de
 * test, et un champ sur `users` coûterait une migration, un `additionalFields` better-auth
 * et un endpoint pour un booléen qu'on veut pouvoir réinitialiser d'un clic en recette.
 * Contrepartie assumée : le compte revoit la présentation sur un autre navigateur.
 */
const SEEN_KEY = 'otelo.onboarding.welcomeSeen'

/** Le stockage local jette en navigation privée ou cookies bloqués : jamais bloquant ici. */
const hasBeenSeen = (): boolean => {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

const markAsSeen = (): void => {
  try {
    localStorage.setItem(SEEN_KEY, '1')
  } catch {
    // Sans stockage, la présentation reviendra : c'est préférable à une page qui casse.
  }
}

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
 * Elle est indépendante de la modale de type d'organisation : elle ne consulte ni la
 * session, ni `?selectType`. Les deux peuvent donc se présenter au même passage, et c'est
 * assumé — faire dépendre la présentation du profil la rendait invisible dès que la
 * session tardait ou que le type manquait.
 *
 * Tant que le didacticiel est obligatoire, la présentation revient jusqu'à ce que le compte
 * l'ait vue (suivi par compte, plus par navigateur), et « Plus tard » disparaît. Sa fermeture,
 * quelle qu'elle soit, libère alors les bulles imposées par `MandatoryCreationTutorial`.
 */
export function OteloWelcomeModal() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [, setTuto] = useQueryState('tuto', parseAsString)
  const { isPending, isRequired, userId } = useTutorialRequirement()
  const isMandatory = isRequired && !!userId
  // Lu dans les rappels du DSFR, qui peuvent garder la fermeture du premier rendu.
  const mandatoryUserIdRef = useRef<string | null>(null)
  mandatoryUserIdRef.current = isMandatory && userId ? userId : null
  const [isMounted, setIsMounted] = useState(false)
  // Une fois la présentation réellement affichée, elle ne doit plus se rouvrir : sans ce
  // drapeau, la fermeture repasserait `isOpen` à `false` et relancerait les tentatives.
  const hasBeenDisclosedRef = useRef(false)

  const isOpen = useIsModalOpen(WelcomeModal, {
    onConceal: () => {
      if (mandatoryUserIdRef.current) markWelcomeDone(mandatoryUserIdRef.current)
    },
    onDisclose: () => {
      hasBeenDisclosedRef.current = true
      // Marqué à l'affichage effectif, pas à l'intention : si le DSFR n'a pas réussi à
      // ouvrir le dialogue, la présentation doit rester due au prochain passage.
      markAsSeen()
    },
  })

  // Échappatoire de recette : rejoue la présentation sans avoir à vider le stockage local.
  const isForced = searchParams.get('bienvenue') !== null

  useEffect(() => {
    // Le caractère obligatoire dépend de la session : on attend de le connaître.
    if (pathname !== CREATION_FIRST_STEP_PATH || isPending) {
      return
    }

    const isDue = isMandatory && userId ? !isWelcomeDone(userId) : !hasBeenSeen()
    if (!isDue && !isForced) {
      return
    }

    setIsMounted(true)
  }, [pathname, isForced, isPending, isMandatory, userId])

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
        // Le dialogue n'a jamais pu s'ouvrir : le didacticiel imposé ne doit pas l'attendre indéfiniment.
        if (isMandatory && userId) markWelcomeDone(userId)
        return
      }
      attempt()
    }, OPEN_RETRY_MS)

    return () => clearInterval(timer)
  }, [isMounted, isOpen, isMandatory, userId])

  if (!isMounted) {
    return null
  }

  return (
    <WelcomeModal.Component
      title={OTELO_INTRO.title}
      size="large"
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
      <Image
        className={styles.diagram}
        src={schemaMethodologie}
        alt={OTELO_INTRO.methodology.diagramAlt}
        sizes="(max-width: 62em) 100vw, 820px"
      />
      <h2 className="fr-h6 fr-mb-1w">{OTELO_INTRO.resources.title}</h2>
      <ul className={styles.resources}>
        {OTELO_INTRO.resources.items.map((resource) => (
          <li key={resource.key} className={resource.key === 'guide' ? `${styles.resource} ${styles.highlighted}` : styles.resource}>
            {resource.href ? (
              <a
                className={styles.resourceTitle}
                href={resource.href}
                target="_blank"
                rel="noopener noreferrer"
                title={`${resource.title} - nouvelle fenêtre`}
              >
                {resource.title}
              </a>
            ) : (
              <strong className={styles.resourceTitle}>{resource.title}</strong>
            )}
            <p className="fr-text--sm fr-mb-0">{resource.description}</p>
          </li>
        ))}
      </ul>
    </WelcomeModal.Component>
  )
}
