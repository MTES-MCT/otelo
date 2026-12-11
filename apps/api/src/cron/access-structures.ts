import { AccessStructureNature } from '~/generated/prisma/enums'
import type { Champ, DossierNode } from './interfaces/demarches-simplifiees.interface'

/** Intitulés des champs de la démarche « Accès à Otelo » (voir sa page de préremplissage sur Démarches Simplifiées). */
export const STRUCTURE_NAME_LABEL = 'Nom de la structure'
export const STRUCTURE_NATURE_LABEL = 'Nature de la structure'
/** Choix de la forme « Auvergne-Rhône-Alpes (84) », code INSEE entre parenthèses. */
export const ACCESS_REGION_LABEL = 'Indiquez la région à laquelle vous souhaitez accéder'
/** Choix sans code (« Auvergne-Rhône-Alpes »), lu à défaut du précédent. */
export const REGION_LABEL = 'Région'

const REGION_CODES_BY_NAME: Record<string, string> = {
  'auvergne-rhone-alpes': '84',
  'bourgogne-franche-comte': '27',
  bretagne: '53',
  'centre-val de loire': '24',
  corse: '94',
  'grand est': '44',
  'hauts-de-france': '32',
  'ile-de-france': '11',
  normandie: '28',
  'nouvelle-aquitaine': '75',
  occitanie: '76',
  'pays de la loire': '52',
  "provence-alpes-cote d'azur": '93',
}

export type AccessStructureInput = {
  dossierNumber: number
  name: string
  nature: AccessStructureNature
  regionCode: string | null
  acceptedAt: Date | null
}

/** Minuscules, sans accents, apostrophe typographique ramenée à l'apostrophe droite et espaces réduites. */
export function normalizeLabel(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`]/g, "'").toLowerCase().replace(/\s+/g, ' ').trim()
}

const champValue = (champs: Champ[], label: string): string | null => {
  const champ = champs.find((candidate) => candidate.label === label)
  const value = (champ?.stringValue ?? champ?.value)?.trim()
  return value ? value : null
}

export function toStructureNature(label: string | null): AccessStructureNature {
  const normalized = normalizeLabel(label ?? '')
  if (normalized.startsWith('collectivite')) return AccessStructureNature.COLLECTIVITE
  if (normalized.startsWith("service de l'etat") || normalized.startsWith('service deconcentre')) return AccessStructureNature.ETAT
  if (normalized.startsWith("agence d'urbanisme")) return AccessStructureNature.AGENCE_URBANISME
  if (normalized.startsWith('etablissement public foncier')) return AccessStructureNature.EPF
  if (normalized.startsWith('bailleur')) return AccessStructureNature.BAILLEUR_SOCIAL
  return AccessStructureNature.AUTRE
}

export function toRegionCode(champs: Champ[]): string | null {
  const accessRegion = champValue(champs, ACCESS_REGION_LABEL)
  const code = accessRegion?.match(/\((\d{2})\)\s*$/)?.[1]
  if (code) return code

  const region = accessRegion ?? champValue(champs, REGION_LABEL)
  return region ? (REGION_CODES_BY_NAME[normalizeLabel(region)] ?? null) : null
}

/** Structure d'un dossier accepté ; nulle si le dossier n'est pas accepté ou ne porte ni numéro ni nom de structure. */
export function extractAccessStructure(dossier: DossierNode): AccessStructureInput | null {
  if (dossier.state !== 'accepte' || dossier.number == null) return null

  const champs = dossier.champs ?? []
  const name = champValue(champs, STRUCTURE_NAME_LABEL)?.replace(/\s+/g, ' ')
  if (!name) return null

  return {
    dossierNumber: dossier.number,
    name,
    nature: toStructureNature(champValue(champs, STRUCTURE_NATURE_LABEL)),
    regionCode: toRegionCode(champs),
    acceptedAt: dossier.dateTraitement ? new Date(dossier.dateTraitement) : null,
  }
}
