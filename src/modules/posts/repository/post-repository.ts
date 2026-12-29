import type { Post } from '../domain/post.js';

/** Port: what the posts app cases need from persistence. */
export interface PostRepository {
  findById(id: string): Promise<Post | undefined>;
  save(post: Post): Promise<void>;
}

/** Interfaces do not exist at runtime, so Nest resolves the port by this token. */
export const POST_REPOSITORY = Symbol('POST_REPOSITORY');
