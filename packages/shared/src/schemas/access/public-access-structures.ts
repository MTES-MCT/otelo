import { z } from 'zod'

/** Nature de la structure, telle que proposée dans la démarche Démarches Simplifiées « Accès à Otelo ». */
export const ACCESS_STRUCTURE_NATURES = ['COLLECTIVITE', 'ETAT', 'AGENCE_URBANISME', 'EPF', 'BAILLEUR_SOCIAL', 'AUTRE'] as const

export type TAccessStructureNature = (typeof ACCESS_STRUCTURE_NATURES)[number]

export const ZPublicAccessStructure = z.strictObject({
  /** Nom saisi dans la demande, sans correction. */
  name: z.string(),
  nature: z.enum(ACCESS_STRUCTURE_NATURES),
  /** Code INSEE de la région choisie dans la demande ; nul si elle n'a pas pu être lue. */
  regionCode: z.string().nullable(),
})

export type TPublicAccessStructure = z.infer<typeof ZPublicAccessStructure>

export const ZPublicAccessStructures = z.strictObject({
  /** Dernière synchronisation avec Démarches Simplifiées, au format ISO ; nulle si aucune n'a encore eu lieu. */
  syncedAt: z.string().nullable(),
  structures: z.array(ZPublicAccessStructure),
})

export type TPublicAccessStructures = z.infer<typeof ZPublicAccessStructures>
