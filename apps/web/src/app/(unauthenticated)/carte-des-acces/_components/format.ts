import type { TAccessStructureNature } from '@otelo/shared'

export const NATURE_LABELS: Record<TAccessStructureNature, string> = {
  COLLECTIVITE: 'Collectivité territoriale',
  ETAT: "Service de l'État",
  AGENCE_URBANISME: "Agence d'urbanisme",
  EPF: 'Établissement public foncier',
  BAILLEUR_SOCIAL: 'Bailleur social',
  AUTRE: 'Autre structure',
}

/** Régions proposées dans la demande d'accès, par code INSEE. */
export const REGION_NAMES: Record<string, string> = {
  '11': 'Île-de-France',
  '24': 'Centre-Val de Loire',
  '27': 'Bourgogne-Franche-Comté',
  '28': 'Normandie',
  '32': 'Hauts-de-France',
  '44': 'Grand Est',
  '52': 'Pays de la Loire',
  '53': 'Bretagne',
  '75': 'Nouvelle-Aquitaine',
  '76': 'Occitanie',
  '84': 'Auvergne-Rhône-Alpes',
  '93': "Provence-Alpes-Côte d'Azur",
  '94': 'Corse',
}

export const regionName = (code: string | null) => (code ? (REGION_NAMES[code] ?? code) : 'Région non renseignée')

/** Recherche insensible à la casse, aux accents et à la ponctuation. */
export const searchable = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
