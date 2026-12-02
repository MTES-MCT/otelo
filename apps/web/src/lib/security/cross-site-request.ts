const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

const hostOf = (value: string | null | undefined): string | null => {
  if (!value) {
    return null
  }
  try {
    return new URL(value).host
  } catch {
    return null
  }
}

/**
 * Indique si une requête qui modifie des données vient d'un autre site que le nôtre.
 *
 * Les routes `/api/*` de Next rejouent chaque requête vers l'API côté serveur, avec les cookies
 * de l'utilisateur et sans l'en-tête Origin : la vérification d'origine de better-auth ne voit
 * jamais la requête d'origine. Le cookie de session étant en `SameSite=Lax`, un POST émis depuis
 * un autre sous-domaine du même site (`*.beta.gouv.fr`) le transporte. Ce contrôle est donc la
 * seule barrière contre la falsification de requête (CSRF).
 *
 * - `Sec-Fetch-Site`, posé par tous les navigateurs récents, fait foi : seul `same-origin` passe
 *   (`none` désigne une navigation saisie par l'utilisateur, impossible pour un POST de page).
 * - À défaut, l'en-tête Origin doit désigner notre hôte.
 * - Sans l'un ni l'autre, la requête ne vient pas d'un navigateur et ne porte donc pas les
 *   cookies d'une victime : on la laisse passer.
 */
export function isCrossSiteMutation(
  method: string,
  headers: { get(name: string): string | null },
  allowedOrigins: Array<string | null | undefined>,
): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) {
    return false
  }

  const fetchSite = headers.get('sec-fetch-site')
  if (fetchSite) {
    return fetchSite !== 'same-origin' && fetchSite !== 'none'
  }

  const origin = headers.get('origin')
  if (!origin) {
    return false
  }

  const originHost = hostOf(origin)
  const requestHost = headers.get('x-forwarded-host') ?? headers.get('host')
  const allowedHosts = new Set([requestHost, ...allowedOrigins.map(hostOf)].filter(Boolean))

  return originHost === null || !allowedHosts.has(originHost)
}
