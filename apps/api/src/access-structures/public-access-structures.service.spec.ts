import { AccessStructureNature } from '~/generated/prisma/enums'
import { PublicAccessStructuresService } from './public-access-structures.service'

describe('PublicAccessStructuresService', () => {
  const syncedAt = new Date('2026-12-10T06:00:00Z')
  const findMany = jest.fn()
  const service = new PublicAccessStructuresService({ accessStructure: { findMany } } as never)

  beforeEach(() => findMany.mockReset())

  it('should expose only name, nature and region, deduplicated per region and sorted by name', async () => {
    // Ordre de la requête : demande acceptée la plus récente d'abord.
    findMany.mockResolvedValue([
      { name: 'DDTM du Finistère', nature: AccessStructureNature.ETAT, regionCode: '53', syncedAt },
      { name: 'Agence d’urbanisme de Brest', nature: AccessStructureNature.AGENCE_URBANISME, regionCode: '53', syncedAt },
      { name: 'DDTM du finistere', nature: AccessStructureNature.ETAT, regionCode: '53', syncedAt },
      { name: 'DDTM du Finistère', nature: AccessStructureNature.ETAT, regionCode: '28', syncedAt },
    ])

    await expect(service.getPublicAccessStructures()).resolves.toEqual({
      syncedAt: '2026-12-10T06:00:00.000Z',
      structures: [
        { name: 'Agence d’urbanisme de Brest', nature: 'AGENCE_URBANISME', regionCode: '53' },
        { name: 'DDTM du Finistère', nature: 'ETAT', regionCode: '53' },
        { name: 'DDTM du Finistère', nature: 'ETAT', regionCode: '28' },
      ],
    })
  })

  it('should return no sync date before the first synchronisation', async () => {
    findMany.mockResolvedValue([])
    await expect(service.getPublicAccessStructures()).resolves.toEqual({ syncedAt: null, structures: [] })
  })
})
