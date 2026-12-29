import { Catch, HttpException, Logger, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common';
import type { Response } from 'express';
import { ApiException } from '../shared/nest/api-exception.js';

/** Errors raised by Nest or Express themselves, translated into this API's error codes. */
const FRAMEWORK_ERRORS: Record<number, string> = {
  400: 'INVALID_INPUT',
  404: 'ROUTE_NOT_FOUND',
  413: 'PAYLOAD_TOO_LARGE',
};

/** Guarantees that every failure leaves the API as `{ error, message }`. */
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  readonly #logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof ApiException) {
      response.status(exception.getStatus()).json(exception.getResponse());
      return;
    }

    const status = clientErrorStatus(exception);
    if (status !== undefined) {
      response
        .status(status)
        .json({ error: FRAMEWORK_ERRORS[status] ?? 'REQUEST_REJECTED', message: (exception as Error).message });
      return;
    }

    this.#logger.error(exception instanceof Error ? exception.stack : exception);
    if (response.headersSent) {
      response.end();
      return;
    }
    response.status(500).json({ error: 'INTERNAL_ERROR', message: 'Unexpected error.' });
  }
}

/** Express middleware (for example the body parser) throws plain errors with a `statusCode`. */
function clientErrorStatus(exception: unknown): number | undefined {
  if (!(exception instanceof Error)) return undefined;
  const status =
    exception instanceof HttpException ? exception.getStatus() : (exception as { statusCode?: unknown }).statusCode;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}
