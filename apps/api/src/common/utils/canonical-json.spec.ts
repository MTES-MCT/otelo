import { canonicalJson } from './canonical-json'

describe('canonicalJson', () => {
  it('should ignore the order of object keys, at any depth', () => {
    const built = { flowRequirement: { epcis: [{ code: 'a', totals: { renewalNeeds: 1, demographicEvolution: 2 } }] }, total: 3 }
    // Ordre rendu par une colonne jsonb : clés les plus courtes d'abord.
    const fromJsonb = { total: 3, flowRequirement: { epcis: [{ code: 'a', totals: { renewalNeeds: 1, demographicEvolution: 2 } }] } }

    expect(JSON.stringify(built)).not.toBe(JSON.stringify(fromJsonb))
    expect(canonicalJson(built)).toBe(canonicalJson(fromJsonb))
  })

  it('should keep the order of array items', () => {
    expect(canonicalJson([1, 2])).not.toBe(canonicalJson([2, 1]))
  })

  it('should drop undefined values, as a jsonb round trip does', () => {
    expect(canonicalJson({ a: 1, b: undefined })).toBe(canonicalJson({ a: 1 }))
  })

  it('should tell different values apart', () => {
    expect(canonicalJson({ a: 1 })).not.toBe(canonicalJson({ a: 2 }))
  })
})
