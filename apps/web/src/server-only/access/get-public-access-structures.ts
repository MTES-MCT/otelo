import { type TPublicAccessStructures, ZPublicAccessStructures } from '@otelo/shared'
import { resolveApiBaseUrl } from '~/lib/auth/server'

/**
 * Structures autorisées à utiliser Otelo, sans authentification, mises en cache une heure par Next.
 * Ne lève jamais : erreur réseau, délai de 5 secondes dépassé, statut non OK ou réponse
 * invalide renvoient `null`, et la page affiche alors un encart d'indisponibilité.
 */
export async function getPublicAccessStructures(): Promise<TPublicAccessStructures | null> {
  try {
    // Pas d'`unauthFetch` ici : il lit les en-têtes de la requête, ce qui empêcherait la mise en cache.
    const res = await fetch(`${resolveApiBaseUrl()}/access-structures/public`, {
      next: { revalidate: 3600, tags: ['public-access-structures'] },
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) {
      console.error(`Structures autorisées indisponibles (${res.status})`)
      return null
    }
    const result = ZPublicAccessStructures.safeParse(await res.json())
    if (!result.success) console.error('Structures autorisées : réponse non conforme au schéma')
    return result.success ? result.data : null
  } catch (error) {
    console.error('Structures autorisées indisponibles :', error instanceof Error ? error.message : error)
    return null
  }
}
