import { ArgumentsHost } from '@nestjs/common'
import { z } from 'zod'
import { Prisma } from '~/generated/prisma/client'
import { InputErrorsFilter } from './input-errors.filter'

describe('InputErrorsFilter', () => {
  const filter = new InputErrorsFilter()

  const respond = (exception: unknown) => {
    const json = jest.fn()
    const status = jest.fn().mockReturnValue({ json })
    const host = { switchToHttp: () => ({ getResponse: () => ({ status }) }) } as unknown as ArgumentsHost
    filter.catch(exception as never, host)
    return { status: status.mock.calls[0][0], body: json.mock.calls[0][0] }
  }

  const prismaError = (code: string) => new Prisma.PrismaClientKnownRequestError('boom', { code, clientVersion: 'test' })

  it('should answer 400 with the issues for a ZodError', () => {
    const error = z.object({ a: z.string() }).safeParse({}).error

    const { status, body } = respond(error)

    expect(status).toBe(400)
    expect(body.errors).toEqual(error?.issues)
  })

  it.each([
    ['P2025', 404],
    ['P2003', 400],
    ['P2002', 409],
    ['P1001', 500],
  ])('should map Prisma %s to %i', (code, expected) => {
    expect(respond(prismaError(code)).status).toBe(expected)
  })

  it('should answer 400 for a Prisma validation error', () => {
    expect(respond(new Prisma.PrismaClientValidationError('Argument skip: NaN', { clientVersion: 'test' })).status).toBe(400)
  })
})
