import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { ApiErrors } from '../../../../shared/nest/api-errors.js';
import { valueOrThrow } from '../../../../shared/nest/api-exception.js';
import { __appCase__, type __AppCase__Deps, type __AppCase__Error, type __AppCase__Output } from './app-rules.js';

export const __APP_CASE___DEPS = Symbol('__APP_CASE___DEPS');

/** Exhaustive: the compiler fails if an error code has no status. */
const STATUS_BY_ERROR: Record<__AppCase__Error, number> = {
  SOMETHING_NOT_FOUND: 404,
};

/** Transport shape only. Business validation belongs in domain/ or app-rules.ts. */
class __AppCase__Body {
  @ApiProperty()
  @IsString()
  field!: string;
}

class __AppCase__Response implements __AppCase__Output {
  @ApiProperty() id!: string;
}

@ApiTags('__module__')
@Controller('__module__')
export class __AppCase__Controller {
  constructor(@Inject(__APP_CASE___DEPS) private readonly deps: __AppCase__Deps) {}

  // Add @RequiresUser() and @RequesterId() from shared/nest/requester.js if it needs a user.
  @Post()
  @ApiCreatedResponse({ type: __AppCase__Response })
  @ApiErrors({ INVALID_INPUT: 400, ...STATUS_BY_ERROR })
  async __appCase__(@Body() body: __AppCase__Body): Promise<__AppCase__Response> {
    void body; // map body -> input
    const result = await __appCase__({ /* ... */ }, this.deps);
    return valueOrThrow(result, STATUS_BY_ERROR);
  }
}
