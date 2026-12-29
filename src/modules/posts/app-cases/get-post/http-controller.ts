import { Controller, Get, Inject, Param } from '@nestjs/common';
import { ApiOkResponse, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../../../../shared/nest/api-errors.js';
import { valueOrThrow } from '../../../../shared/nest/api-exception.js';
import { OptionalUser, RequesterId } from '../../../../shared/nest/requester.js';
import { getPost, type GetPostDeps, type GetPostError, type GetPostOutput } from './app-rules.js';

export const GET_POST_DEPS = Symbol('GET_POST_DEPS');

const STATUS_BY_ERROR: Record<GetPostError, number> = {
  POST_NOT_FOUND: 404,
};

class GetPostResponse implements GetPostOutput {
  @ApiProperty() id!: string;
  @ApiProperty() authorId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() body!: string;
  @ApiProperty({ enum: ['draft', 'published'] }) status!: GetPostOutput['status'];
  @ApiPropertyOptional({ format: 'date-time' }) publishedAt?: string;
}

@ApiTags('posts')
@Controller('posts')
export class GetPostController {
  constructor(@Inject(GET_POST_DEPS) private readonly deps: GetPostDeps) {}

  @Get(':postId')
  @OptionalUser()
  @ApiOkResponse({ type: GetPostResponse })
  @ApiErrors(STATUS_BY_ERROR)
  async getPost(
    @Param('postId') postId: string,
    @RequesterId() requesterId: string | undefined,
  ): Promise<GetPostResponse> {
    const result = await getPost({ postId, ...(requesterId ? { requesterId } : {}) }, this.deps);
    return valueOrThrow(result, STATUS_BY_ERROR);
  }
}
