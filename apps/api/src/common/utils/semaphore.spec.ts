import { Semaphore } from './semaphore'

const deferred = () => {
  let resolve!: () => void
  const promise = new Promise<void>((r) => {
    resolve = r
  })
  return { promise, resolve }
}

describe('Semaphore', () => {
  it('should never run more tasks than its capacity', async () => {
    const semaphore = new Semaphore(2)
    let running = 0
    let peak = 0
    const gates = [deferred(), deferred(), deferred(), deferred()]

    const runs = gates.map((gate) =>
      semaphore.run(async () => {
        running++
        peak = Math.max(peak, running)
        await gate.promise
        running--
      }),
    )

    await Promise.resolve()
    expect(running).toBe(2)

    for (const gate of gates) gate.resolve()
    await Promise.all(runs)

    expect(peak).toBe(2)
  })

  it('should free its slot when a task fails', async () => {
    const semaphore = new Semaphore(1)

    await expect(semaphore.run(() => Promise.reject(new Error('boom')))).rejects.toThrow('boom')

    await expect(semaphore.run(async () => 'ok')).resolves.toBe('ok')
  })

  it('should refuse a capacity below 1', () => {
    expect(() => new Semaphore(0)).toThrow()
  })
})
