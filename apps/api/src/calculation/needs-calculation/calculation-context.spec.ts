import { calculationContextFor, runWithCalculationContext, scopedCalculationContext } from './calculation-context'

describe('calculation-context', () => {
  it('should derive millesime, base year and coefficient from the scenario', () => {
    expect(calculationContextFor({ millesime: '2022', projection: 2030, b1_horizon_resorption: 2050 })).toEqual({
      millesime: '2022',
      baseYear: 2022,
      coefficient: 2030 / 2050,
    })
  })

  it('should cap the coefficient at 1 when the projection reaches the resorption horizon', () => {
    expect(calculationContextFor({ millesime: '2021', projection: 2050, b1_horizon_resorption: 2040 }).coefficient).toBe(1)
  })

  it('should refuse to be read outside a calculation', () => {
    expect(() => scopedCalculationContext.millesime).toThrow('Contexte de calcul absent')
  })

  it('should keep each concurrent calculation in its own context', async () => {
    const readAfterYield = async () => {
      await new Promise((resolve) => setTimeout(resolve, 5))
      return scopedCalculationContext.millesime
    }

    const [first, second] = await Promise.all([
      runWithCalculationContext({ millesime: '2021', baseYear: 2021, coefficient: 1 }, readAfterYield),
      runWithCalculationContext({ millesime: '2022', baseYear: 2022, coefficient: 1 }, readAfterYield),
    ])

    expect(first).toBe('2021')
    expect(second).toBe('2022')
  })
})
