import { randomUUID } from 'node:crypto';
import { Module } from '@nestjs/common';
import type { GetUserDeps } from './app-cases/get-user/app-rules.js';
import { GET_USER_DEPS, GetUserController } from './app-cases/get-user/http-controller.js';
import type { SignUpUserDeps } from './app-cases/sign-up-user/app-rules.js';
import { SIGN_UP_USER_DEPS, SignUpUserController } from './app-cases/sign-up-user/http-controller.js';
import { InMemoryUserRepository } from './repository/in-memory-user-repository.js';
import { USER_REPOSITORY, type UserRepository } from './repository/user-repository.js';

/** Wiring only: one controller and one deps provider per app case. */
@Module({
  controllers: [SignUpUserController, GetUserController],
  providers: [
    { provide: USER_REPOSITORY, useClass: InMemoryUserRepository },
    {
      provide: SIGN_UP_USER_DEPS,
      inject: [USER_REPOSITORY],
      useFactory: (users: UserRepository): SignUpUserDeps => ({
        users,
        generateId: () => randomUUID(),
        now: () => new Date(),
      }),
    },
    {
      provide: GET_USER_DEPS,
      inject: [USER_REPOSITORY],
      useFactory: (users: UserRepository): GetUserDeps => ({ users }),
    },
  ],
  exports: [USER_REPOSITORY],
})
export class UsersModule {}
