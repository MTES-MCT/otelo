/**
 * Régions françaises, sous le nom porté par `epcis.region_name`.
 *
 * C'est ce nom, et non le code INSEE, qui est rattaché à un compte DREAL (`users.region`) : les
 * statistiques de pilotage filtrent les EPCI sur `COALESCE(region_name, region)`.
 */
export const FRENCH_REGIONS = [
  'Auvergne-Rhône-Alpes',
  'Bourgogne-Franche-Comté',
  'Bretagne',
  'Centre-Val de Loire',
  'Corse',
  'Grand Est',
  'Guadeloupe',
  'Guyane',
  'Hauts-de-France',
  'Île-de-France',
  'La Réunion',
  'Martinique',
  'Mayotte',
  'Normandie',
  'Nouvelle-Aquitaine',
  'Occitanie',
  'Pays de la Loire',
  "Provence-Alpes-Côte d'Azur",
] as const

export type FrenchRegion = (typeof FRENCH_REGIONS)[number]
