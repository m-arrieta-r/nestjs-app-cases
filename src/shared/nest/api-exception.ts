import { HttpException } from '@nestjs/common';
import type { Result } from '../result.js';

/** The one error shape this API returns: `{ error: CODE, message }`. */
export class ApiException extends HttpException {
  constructor(status: number, error: string, message: string) {
    super({ error, message }, status);
  }
}

/**
 * Turns the Result of an app case into an HTTP response body.
 * `statusByError` is exhaustive: the build fails if an error code has no status.
 */
export function valueOrThrow<T, E extends string>(result: Result<T, E>, statusByError: Record<E, number>): T {
  if (result.ok) return result.value;
  throw new ApiException(statusByError[result.error], result.error, result.message);
}
