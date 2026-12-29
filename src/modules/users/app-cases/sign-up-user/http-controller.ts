import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { ApiErrors } from '../../../../shared/nest/api-errors.js';
import { valueOrThrow } from '../../../../shared/nest/api-exception.js';
import { signUpUser, type SignUpUserDeps, type SignUpUserError, type SignUpUserOutput } from './app-rules.js';

export const SIGN_UP_USER_DEPS = Symbol('SIGN_UP_USER_DEPS');

const STATUS_BY_ERROR: Record<SignUpUserError, number> = {
  INVALID_EMAIL: 400,
  INVALID_NAME: 400,
  EMAIL_ALREADY_TAKEN: 409,
};

/** Transport shape only. "Is this a valid email?" is a domain rule. */
class SignUpUserBody {
  @ApiProperty({ example: 'ada@example.com' })
  @IsString()
  email!: string;

  @ApiProperty({ example: 'Ada' })
  @IsString()
  name!: string;
}

class SignUpUserResponse implements SignUpUserOutput {
  @ApiProperty() id!: string;
  @ApiProperty() email!: string;
  @ApiProperty() name!: string;
}

/** Controller: translate HTTP <-> app rules input/output. No business decisions here. */
@ApiTags('users')
@Controller('users')
export class SignUpUserController {
  constructor(@Inject(SIGN_UP_USER_DEPS) private readonly deps: SignUpUserDeps) {}

  @Post()
  @ApiCreatedResponse({ type: SignUpUserResponse })
  @ApiErrors({ INVALID_INPUT: 400, ...STATUS_BY_ERROR })
  async signUpUser(@Body() body: SignUpUserBody): Promise<SignUpUserResponse> {
    const result = await signUpUser({ email: body.email, name: body.name }, this.deps);
    return valueOrThrow(result, STATUS_BY_ERROR);
  }
}
