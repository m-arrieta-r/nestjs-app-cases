import { Controller, Get, Inject, Param } from '@nestjs/common';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../../../../shared/nest/api-errors.js';
import { valueOrThrow } from '../../../../shared/nest/api-exception.js';
import { getUser, type GetUserDeps, type GetUserError, type GetUserOutput } from './app-rules.js';

export const GET_USER_DEPS = Symbol('GET_USER_DEPS');

const STATUS_BY_ERROR: Record<GetUserError, number> = {
  USER_NOT_FOUND: 404,
};

class GetUserResponse implements GetUserOutput {
  @ApiProperty() id!: string;
  @ApiProperty() email!: string;
  @ApiProperty() name!: string;
}

@ApiTags('users')
@Controller('users')
export class GetUserController {
  constructor(@Inject(GET_USER_DEPS) private readonly deps: GetUserDeps) {}

  @Get(':userId')
  @ApiOkResponse({ type: GetUserResponse })
  @ApiErrors(STATUS_BY_ERROR)
  async getUser(@Param('userId') userId: string): Promise<GetUserResponse> {
    return valueOrThrow(await getUser({ userId }, this.deps), STATUS_BY_ERROR);
  }
}
