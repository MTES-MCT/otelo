/**
 * Sérialise une valeur JSON avec les clés d'objet triées, à toute profondeur.
 *
 * PostgreSQL ne conserve pas l'ordre des clés d'une colonne `jsonb` (les plus courtes d'abord,
 * puis par octets) : un objet relu depuis la base n'a donc jamais le même `JSON.stringify` que
 * l'objet construit en JavaScript, même à contenu identique. Trier les clés rend la comparaison
 * indépendante de cet ordre.
 */
export function canonicalJson(value: unknown): string {
  return JSON.stringify(value, (_key, current: unknown) => {
    if (current === null || typeof current !== 'object' || Array.isArray(current)) {
      return current
    }

    const record = current as Record<string, unknown>
    return Object.fromEntries(
      Object.keys(record)
        .sort()
        .map((key) => [key, record[key]]),
    )
  })
}
