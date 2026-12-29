import { randomUUID } from 'node:crypto';
import { ConfigurableModuleBuilder, Module } from '@nestjs/common';
import type { CreatePostDraftDeps } from './app-cases/create-post-draft/app-rules.js';
import { CREATE_POST_DRAFT_DEPS, CreatePostDraftController } from './app-cases/create-post-draft/http-controller.js';
import type { GetPostDeps } from './app-cases/get-post/app-rules.js';
import { GET_POST_DEPS, GetPostController } from './app-cases/get-post/http-controller.js';
import type { PublishPostDeps } from './app-cases/publish-post/app-rules.js';
import { PUBLISH_POST_DEPS, PublishPostController } from './app-cases/publish-post/http-controller.js';
import { InMemoryPostRepository } from './repository/in-memory-post-repository.js';
import { POST_REPOSITORY, type PostRepository } from './repository/post-repository.js';

/** What this module needs from other modules. The composition root (main/) provides it. */
export type PostsModuleNeeds = Pick<CreatePostDraftDeps, 'authorExists'>;

const { ConfigurableModuleClass, MODULE_OPTIONS_TOKEN: POSTS_MODULE_NEEDS } =
  new ConfigurableModuleBuilder<PostsModuleNeeds>().build();

/** Wiring only: one controller and one deps provider per app case. */
@Module({
  controllers: [CreatePostDraftController, PublishPostController, GetPostController],
  providers: [
    { provide: POST_REPOSITORY, useClass: InMemoryPostRepository },
    {
      provide: CREATE_POST_DRAFT_DEPS,
      inject: [POST_REPOSITORY, POSTS_MODULE_NEEDS],
      useFactory: (posts: PostRepository, { authorExists }: PostsModuleNeeds): CreatePostDraftDeps => ({
        posts,
        authorExists,
        generateId: () => randomUUID(),
        now: () => new Date(),
      }),
    },
    {
      provide: PUBLISH_POST_DEPS,
      inject: [POST_REPOSITORY],
      useFactory: (posts: PostRepository): PublishPostDeps => ({ posts, now: () => new Date() }),
    },
    {
      provide: GET_POST_DEPS,
      inject: [POST_REPOSITORY],
      useFactory: (posts: PostRepository): GetPostDeps => ({ posts }),
    },
  ],
})
export class PostsModule extends ConfigurableModuleClass {}
