'use client'

import { useCallback } from 'react'
import { useSession } from '~/lib/auth/client'
import { clearTutorialProgress } from './tutorial-progress'

/**
 * Le didacticiel de création est obligatoire tant que le compte ne l'a pas terminé une fois.
 * La présentation d'Otelo, qui l'ouvre, est due tant que le compte ne l'a pas vue.
 *
 * Les deux sont enregistrées en base (`users.tutorial_completed_at`, `users.welcome_seen_at`) :
 * les remettre à nul suffit à rejouer le parcours, quel que soit le navigateur.
 *
 * Jamais en impersonation : l'administrateur ne doit ni subir le parcours, ni le valider à la
 * place de l'utilisateur.
 */
export const useTutorialRequirement = () => {
  const { data: session, isPending, refetch } = useSession()
  const userId = session?.user.id
  const isImpersonating = !!session?.session.impersonatedBy
  const isRequired = !!session && !session.user.tutorialCompletedAt && !isImpersonating
  const isWelcomeDue = !!session && !session.user.welcomeSeenAt && !isImpersonating

  const markCompleted = useCallback(async () => {
    if (!userId) return
    const response = await fetch('/api/users/me/tutorial-completed', { method: 'POST' })
    if (!response.ok) return
    clearTutorialProgress(userId)
    await refetch()
  }, [userId, refetch])

  const markWelcomeSeen = useCallback(async () => {
    if (!userId || isImpersonating) return
    const response = await fetch('/api/users/me/welcome-seen', { method: 'POST' })
    if (!response.ok) return
    await refetch()
  }, [userId, isImpersonating, refetch])

  return { isPending, isRequired, isWelcomeDue, markCompleted, markWelcomeSeen, userId }
}
