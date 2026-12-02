import type { TPublicStatistics } from '@otelo/shared'
import { PrismaService } from '~/db/prisma.service'
import { ImpactStatisticsService } from './impact-statistics.service'
import { PUBLIC_STATISTICS_TTL_MS, PublicStatisticsService } from './public-statistics.service'

describe('PublicStatisticsService.getCachedPublicStatistics', () => {
  let service: PublicStatisticsService
  let compute: jest.SpyInstance

  beforeEach(() => {
    jest.useFakeTimers()
    service = new PublicStatisticsService({} as PrismaService, {} as ImpactStatisticsService)
    compute = jest.spyOn(service, 'getPublicStatistics')
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  const statistics = (generatedAt: string) => ({ generatedAt }) as unknown as TPublicStatistics

  it('should compute once, then serve the cached value until it expires', async () => {
    compute.mockResolvedValueOnce(statistics('first')).mockResolvedValueOnce(statistics('second'))

    await expect(service.getCachedPublicStatistics()).resolves.toMatchObject({ generatedAt: 'first' })
    await expect(service.getCachedPublicStatistics()).resolves.toMatchObject({ generatedAt: 'first' })
    expect(compute).toHaveBeenCalledTimes(1)

    jest.advanceTimersByTime(PUBLIC_STATISTICS_TTL_MS + 1)

    await expect(service.getCachedPublicStatistics()).resolves.toMatchObject({ generatedAt: 'second' })
    expect(compute).toHaveBeenCalledTimes(2)
  })

  it('should share one computation between simultaneous calls', async () => {
    compute.mockResolvedValue(statistics('shared'))

    await Promise.all([service.getCachedPublicStatistics(), service.getCachedPublicStatistics(), service.getCachedPublicStatistics()])

    expect(compute).toHaveBeenCalledTimes(1)
  })

  it('should not cache a failure', async () => {
    compute.mockRejectedValueOnce(new Error('base indisponible')).mockResolvedValueOnce(statistics('recovered'))

    await expect(service.getCachedPublicStatistics()).rejects.toThrow('base indisponible')
    await expect(service.getCachedPublicStatistics()).resolves.toMatchObject({ generatedAt: 'recovered' })
  })
})
