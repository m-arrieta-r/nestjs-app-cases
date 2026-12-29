/**
 * Public API of the posts module. Other modules and the composition root may only
 * import from this file (enforced by scripts/check-boundaries.mjs).
 */
export type { Post } from './domain/post.js';
export { PostsModule, type PostsModuleNeeds } from './posts.module.js';
