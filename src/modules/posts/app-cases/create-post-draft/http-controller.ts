import { Body, Controller, Inject, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { ApiErrors } from '../../../../shared/nest/api-errors.js';
import { valueOrThrow } from '../../../../shared/nest/api-exception.js';
import { RequesterId, RequiresUser } from '../../../../shared/nest/requester.js';
import {
  createPostDraft,
  type CreatePostDraftDeps,
  type CreatePostDraftError,
  type CreatePostDraftOutput,
} from './app-rules.js';

export const CREATE_POST_DRAFT_DEPS = Symbol('CREATE_POST_DRAFT_DEPS');

const STATUS_BY_ERROR: Record<CreatePostDraftError, number> = {
  INVALID_TITLE: 400,
  INVALID_BODY: 400,
  AUTHOR_NOT_FOUND: 404,
};

class CreatePostDraftBody {
  @ApiProperty({ example: 'Hello' })
  @IsString()
  title!: string;

  @ApiProperty({ example: 'World' })
  @IsString()
  body!: string;
}

class CreatePostDraftResponse implements CreatePostDraftOutput {
  @ApiProperty() id!: string;
  @ApiProperty() authorId!: string;
  @ApiProperty() title!: string;
  @ApiProperty() body!: string;
  @ApiProperty({ enum: ['draft'] }) status!: 'draft';
}

@ApiTags('posts')
@Controller('posts')
export class CreatePostDraftController {
  constructor(@Inject(CREATE_POST_DRAFT_DEPS) private readonly deps: CreatePostDraftDeps) {}

  @Post()
  @RequiresUser()
  @ApiCreatedResponse({ type: CreatePostDraftResponse })
  @ApiErrors({ INVALID_INPUT: 400, ...STATUS_BY_ERROR })
  async createPostDraft(
    @RequesterId() authorId: string,
    @Body() body: CreatePostDraftBody,
  ): Promise<CreatePostDraftResponse> {
    const result = await createPostDraft({ authorId, title: body.title, body: body.body }, this.deps);
    return valueOrThrow(result, STATUS_BY_ERROR);
  }
}
