/** Limite le nombre de tâches exécutées en même temps ; les suivantes attendent leur tour, dans l'ordre d'arrivée. */
export class Semaphore {
  private active = 0
  private readonly waiting: Array<() => void> = []

  constructor(private readonly capacity: number) {
    if (!Number.isInteger(capacity) || capacity < 1) {
      throw new Error(`Capacité de sémaphore invalide : ${capacity}`)
    }
  }

  async run<T>(task: () => Promise<T>): Promise<T> {
    await this.acquire()
    try {
      return await task()
    } finally {
      this.release()
    }
  }

  private acquire(): Promise<void> {
    if (this.active < this.capacity) {
      this.active++
      return Promise.resolve()
    }
    return new Promise((resolve) => this.waiting.push(resolve))
  }

  private release(): void {
    const next = this.waiting.shift()
    if (next) {
      // La place est transmise directement à la tâche suivante : `active` ne change pas.
      next()
      return
    }
    this.active--
  }
}
