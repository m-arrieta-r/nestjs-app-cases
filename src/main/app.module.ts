import { Module, ValidationPipe } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { PostsModule } from '../modules/posts/index.js';
import { USER_REPOSITORY, UsersModule, type UserRepository } from '../modules/users/index.js';
import { ApiException } from '../shared/nest/api-exception.js';
import { ApiExceptionFilter } from './api-exception-filter.js';

/**
 * Composition root: the only place that knows every module. What one module needs
 * from another is wired here, so modules never import each other.
 */
@Module({
  imports: [
    UsersModule,
    PostsModule.registerAsync({
      imports: [UsersModule],
      inject: [USER_REPOSITORY],
      useFactory: (users: UserRepository) => ({
        authorExists: async (id: string) => (await users.findById(id)) !== undefined,
      }),
    }),
  ],
  providers: [
    { provide: APP_FILTER, useClass: ApiExceptionFilter },
    {
      provide: APP_PIPE,
      useValue: new ValidationPipe({
        whitelist: true,
        exceptionFactory: (errors) =>
          new ApiException(
            400,
            'INVALID_INPUT',
            errors.flatMap((error) => Object.values(error.constraints ?? {})).join('; ') || 'Invalid request body.',
          ),
      }),
    },
  ],
})
export class AppModule {}
