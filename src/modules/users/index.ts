/**
 * Public API of the users module. Other modules and the composition root may only
 * import from this file (enforced by scripts/check-boundaries.mjs).
 */
export type { User } from './domain/user.js';
export { USER_REPOSITORY, type UserRepository } from './repository/user-repository.js';
export { UsersModule } from './users.module.js';
