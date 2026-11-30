import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common'
import type { Response } from 'express'
import { ZodError } from 'zod'
import { Prisma } from '~/generated/prisma/client'

type TErrorBody = { statusCode: number; message: string; errors?: unknown }

/** Codes Prisma que provoque une donnée fournie par l'appelant, et leur statut HTTP. */
const PRISMA_CLIENT_ERRORS: Record<string, { status: HttpStatus; message: string }> = {
  P2002: { status: HttpStatus.CONFLICT, message: 'Cette ressource existe déjà' },
  P2003: { status: HttpStatus.BAD_REQUEST, message: 'Référence inconnue' },
  P2025: { status: HttpStatus.NOT_FOUND, message: 'Ressource introuvable' },
}

/**
 * Traduit en 4xx les erreurs dues aux données de la requête plutôt qu'au serveur.
 *
 * Sans ce filtre, une ZodError levée par un `.parse` dans un contrôleur, un identifiant inconnu
 * (P2025), une clé étrangère invalide (P2003) ou une valeur hors type (NaN dans une colonne
 * entière, valeur d'énumération inconnue) remontaient en erreur 500 : la réponse ne disait rien
 * de la cause à l'appelant, et le suivi des erreurs serveur se remplissait de saisies invalides.
 * Les autres codes Prisma restent des erreurs 500.
 */
@Catch(ZodError, Prisma.PrismaClientKnownRequestError, Prisma.PrismaClientValidationError)
export class InputErrorsFilter implements ExceptionFilter {
  private readonly logger = new Logger(InputErrorsFilter.name)

  catch(exception: ZodError | Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientValidationError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>()
    const body = this.toBody(exception)

    if (body.statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(exception)
    } else {
      this.logger.warn(`${body.statusCode} ${body.message} — ${exception.message.split('\n').pop()}`)
    }

    response.status(body.statusCode).json(body)
  }

  private toBody(exception: ZodError | Prisma.PrismaClientKnownRequestError | Prisma.PrismaClientValidationError): TErrorBody {
    if (exception instanceof ZodError) {
      return { statusCode: HttpStatus.BAD_REQUEST, message: 'Validation failed', errors: exception.issues }
    }

    if (exception instanceof Prisma.PrismaClientValidationError) {
      return { statusCode: HttpStatus.BAD_REQUEST, message: 'Paramètres invalides' }
    }

    const known = PRISMA_CLIENT_ERRORS[exception.code]
    if (known) {
      return { statusCode: known.status, message: known.message }
    }

    return { statusCode: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Internal server error' }
  }
}
