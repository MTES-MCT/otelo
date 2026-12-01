import { FRENCH_REGIONS } from '@otelo/shared'
import { z } from 'zod'

export const ZUpdateUserAccess = z.object({
  hasAccess: z.boolean(),
})

export const ZUpdateUserRegion = z.object({
  region: z.enum(FRENCH_REGIONS).nullable(),
})
export type TUpdateUserAccess = z.output<typeof ZUpdateUserAccess>
export type TUpdateUserRegion = z.output<typeof ZUpdateUserRegion>
