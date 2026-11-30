/** En-têtes d'un fichier renvoyé par l'API qu'il est utile de transmettre au navigateur. */
const FORWARDED_DOWNLOAD_HEADERS = ['content-type', 'content-disposition']

/**
 * En-têtes à recopier depuis une réponse de l'API vers le navigateur pour un téléchargement.
 *
 * Recopier tous les en-têtes reçus faisait servir par notre propre origine ce que l'API renvoie
 * (cookies, politique de sécurité, cache…) : seule une liste fermée est transmise.
 */
export function downloadHeaders(response: Response): Headers {
  const headers = new Headers()
  for (const name of FORWARDED_DOWNLOAD_HEADERS) {
    const value = response.headers.get(name)
    if (value !== null) {
      headers.set(name, value)
    }
  }
  return headers
}
