import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';

/**
 * Documents error responses in OpenAPI from the same map the controller uses at
 * runtime, so the docs cannot drift from the behaviour.
 */
export function ApiErrors(statusByError: Record<string, number>): MethodDecorator {
  const codesByStatus = new Map<number, string[]>();
  for (const [code, status] of Object.entries(statusByError)) {
    codesByStatus.set(status, [...(codesByStatus.get(status) ?? []), code]);
  }

  return applyDecorators(
    ...[...codesByStatus].map(([status, codes]) =>
      ApiResponse({
        status,
        description: codes.join(' | '),
        schema: {
          type: 'object',
          required: ['error', 'message'],
          properties: { error: { type: 'string', enum: codes }, message: { type: 'string' } },
        },
      }),
    ),
  );
}
