import { Controller, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { ApiOkResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../../../../shared/nest/api-errors.js';
import { valueOrThrow } from '../../../../shared/nest/api-exception.js';
import { RequesterId, RequiresUser } from '../../../../shared/nest/requester.js';
import { publishPost, type PublishPostDeps, type PublishPostError, type PublishPostOutput } from './app-rules.js';

export const PUBLISH_POST_DEPS = Symbol('PUBLISH_POST_DEPS');

const STATUS_BY_ERROR: Record<PublishPostError, number> = {
  POST_NOT_FOUND: 404,
  NOT_POST_AUTHOR: 403,
  ALREADY_PUBLISHED: 409,
};

class PublishPostResponse implements PublishPostOutput {
  @ApiProperty() id!: string;
  @ApiProperty({ enum: ['published'] }) status!: 'published';
  @ApiProperty({ format: 'date-time' }) publishedAt!: string;
}

@ApiTags('posts')
@Controller('posts')
export class PublishPostController {
  constructor(@Inject(PUBLISH_POST_DEPS) private readonly deps: PublishPostDeps) {}

  @Post(':postId/publish')
  @HttpCode(200)
  @RequiresUser()
  @ApiOkResponse({ type: PublishPostResponse })
  @ApiErrors(STATUS_BY_ERROR)
  async publishPost(
    @Param('postId') postId: string,
    @RequesterId() requesterId: string,
  ): Promise<PublishPostResponse> {
    return valueOrThrow(await publishPost({ postId, requesterId }, this.deps), STATUS_BY_ERROR);
  }
}
