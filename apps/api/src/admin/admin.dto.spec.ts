import { ZUpdateUserRegion } from './admin.dto'

describe('ZUpdateUserRegion', () => {
  // L'écran d'administration envoie le nom de la région, comparé ensuite à `epcis.region_name`.
  it('should accept a region name', () => {
    expect(ZUpdateUserRegion.parse({ region: 'Bretagne' })).toEqual({ region: 'Bretagne' })
    expect(ZUpdateUserRegion.parse({ region: "Provence-Alpes-Côte d'Azur" }).region).toBe("Provence-Alpes-Côte d'Azur")
  })

  it('should accept clearing the region', () => {
    expect(ZUpdateUserRegion.parse({ region: null })).toEqual({ region: null })
  })

  it('should refuse an INSEE code or an unknown name', () => {
    expect(ZUpdateUserRegion.safeParse({ region: '53' }).success).toBe(false)
    expect(ZUpdateUserRegion.safeParse({ region: 'Atlantide' }).success).toBe(false)
  })
})
