import {
  applyDecorators,
  createParamDecorator,
  UseGuards,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { ApiHeader } from '@nestjs/swagger';
import type { Request } from 'express';
import { ApiErrors } from './api-errors.js';
import { ApiException } from './api-exception.js';

/**
 * `x-user-id` stands in for real authentication. To adopt JWT, sessions, etc.,
 * change this file only: the app cases just receive a requester id.
 */
const HEADER = 'x-user-id';

function requesterIdFrom(context: ExecutionContext): string | undefined {
  return context.switchToHttp().getRequest<Request>().header(HEADER) || undefined;
}

class RequesterGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (requesterIdFrom(context)) return true;
    throw new ApiException(401, 'UNAUTHENTICATED', `Missing ${HEADER} header.`);
  }
}

/** Rejects anonymous requests with 401 UNAUTHENTICATED. */
export function RequiresUser(): MethodDecorator {
  return applyDecorators(
    UseGuards(RequesterGuard),
    ApiHeader({ name: HEADER, required: true }),
    ApiErrors({ UNAUTHENTICATED: 401 }),
  );
}

/** Documents that the endpoint also accepts anonymous requests. */
export function OptionalUser(): MethodDecorator {
  return applyDecorators(ApiHeader({ name: HEADER, required: false }));
}

/** Injects the requester id. It is always defined on endpoints with `@RequiresUser()`. */
export const RequesterId = createParamDecorator((_: unknown, context: ExecutionContext) => requesterIdFrom(context));
