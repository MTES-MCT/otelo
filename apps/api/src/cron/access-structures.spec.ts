import { AccessStructureNature } from '~/generated/prisma/enums'
import { extractAccessStructure, toRegionCode, toStructureNature } from './access-structures'
import type { DossierNode } from './interfaces/demarches-simplifiees.interface'

const dossier = (overrides: Partial<DossierNode> = {}): DossierNode => ({
  id: 'RG9zc2llci0x',
  number: 42,
  state: 'accepte',
  dateTraitement: '2026-03-04T10:00:00+01:00',
  dateDepot: '2026-03-01',
  dateDerniereModification: '2026-03-04',
  usager: { email: 'referent@test.fr' },
  champs: [
    { id: '1', label: 'Région', stringValue: 'Bretagne' },
    { id: '2', label: 'Nom de la structure', stringValue: '  DDTM   du Finistère ', value: '  DDTM   du Finistère ' },
    { id: '3', label: 'Nature de la structure', stringValue: 'Service de l’État' },
    { id: '4', label: 'Indiquez la région à laquelle vous souhaitez accéder', stringValue: 'Bretagne (53)' },
  ],
  ...overrides,
})

describe('extractAccessStructure', () => {
  it('should read the structure of an accepted dossier', () => {
    expect(extractAccessStructure(dossier())).toEqual({
      dossierNumber: 42,
      name: 'DDTM du Finistère',
      nature: AccessStructureNature.ETAT,
      regionCode: '53',
      acceptedAt: new Date('2026-03-04T09:00:00Z'),
    })
  })

  it('should ignore dossiers that are not accepted', () => {
    expect(extractAccessStructure(dossier({ state: 'en_instruction' }))).toBeNull()
  })

  it('should ignore dossiers without structure name or number', () => {
    expect(extractAccessStructure(dossier({ champs: [] }))).toBeNull()
    expect(extractAccessStructure(dossier({ number: undefined }))).toBeNull()
  })

  it('should fall back to the text value when stringValue is missing', () => {
    const structure = extractAccessStructure(dossier({ champs: [{ id: '2', label: 'Nom de la structure', value: 'CA du Pays Basque' }] }))
    expect(structure).toMatchObject({ name: 'CA du Pays Basque', nature: AccessStructureNature.AUTRE, regionCode: null, dossierNumber: 42 })
  })
})

describe('toStructureNature', () => {
  it.each([
    ['Collectivité locale', AccessStructureNature.COLLECTIVITE],
    ['Service de l’État', AccessStructureNature.ETAT],
    ["Service de l'Etat", AccessStructureNature.ETAT],
    ["Agence d'urbanisme", AccessStructureNature.AGENCE_URBANISME],
    ['Établissement Public Foncier', AccessStructureNature.EPF],
    ['Bailleur social', AccessStructureNature.BAILLEUR_SOCIAL],
    ['Autre (veuillez préciser)', AccessStructureNature.AUTRE],
    [null, AccessStructureNature.AUTRE],
  ])('should map %p', (label, nature) => {
    expect(toStructureNature(label)).toBe(nature)
  })
})

describe('toRegionCode', () => {
  it('should read the INSEE code of the access region', () => {
    expect(
      toRegionCode([
        { id: '1', label: 'Indiquez la région à laquelle vous souhaitez accéder', stringValue: "Provence-Alpes-Côte d'Azur (93)" },
      ]),
    ).toBe('93')
  })

  it('should fall back to the region name', () => {
    expect(toRegionCode([{ id: '1', label: 'Région', stringValue: 'Île-de-France' }])).toBe('11')
    expect(toRegionCode([{ id: '1', label: 'Région', stringValue: 'défaut' }])).toBeNull()
  })
})
