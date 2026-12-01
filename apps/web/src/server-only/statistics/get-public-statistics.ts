import { type TPublicStatistics, ZPublicStatistics } from '@otelo/shared'
import { resolveApiBaseUrl } from '~/lib/auth/server'

/** Valide la réponse de l'API ; `null` si elle ne respecte pas le schéma. */
export function toPublicStatisticsOrNull(payload: unknown): TPublicStatistics | null {
  const result = ZPublicStatistics.safeParse(payload)
  return result.success ? result.data : null
}

/**
 * Statistiques publiques, sans authentification, mises en cache une heure par Next.
 * Ne lève jamais : erreur réseau, délai de 5 secondes dépassé, statut non OK ou réponse
 * invalide renvoient `null`, et la page affiche alors un encart d'indisponibilité.
 */
export async function getPublicStatistics(): Promise<TPublicStatistics | null> {
  try {
    // Pas d'`unauthFetch` ici : il lit les en-têtes de la requête, ce qui empêcherait la mise en cache.
    const res = await fetch(`${resolveApiBaseUrl()}/statistics/public`, {
      next: { revalidate: 3600, tags: ['public-statistics'] },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) {
      console.error(`Statistiques publiques indisponibles (${res.status})`)
      return null
    }
    const statistics = toPublicStatisticsOrNull(await res.json())
    if (!statistics) console.error('Statistiques publiques : réponse non conforme au schéma')
    return statistics
  } catch (error) {
    console.error('Statistiques publiques indisponibles :', error instanceof Error ? error.message : error)
    return null
  }
}
