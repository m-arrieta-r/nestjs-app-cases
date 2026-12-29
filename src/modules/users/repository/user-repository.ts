import type { User } from '../domain/user.js';

/** Port: what the users app cases need from persistence. */
export interface UserRepository {
  findById(id: string): Promise<User | undefined>;
  findByEmail(email: string): Promise<User | undefined>;
  save(user: User): Promise<void>;
}

/** Interfaces do not exist at runtime, so Nest resolves the port by this token. */
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
