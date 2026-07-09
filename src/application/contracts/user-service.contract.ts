import type { User } from "../../generated/prisma/client.js";

export interface IUserService {
  getUserById: (id: number) => Promise<User | null>;
  getUserByEmail: (email: string) => Promise<User | null>;
  getMe: (userId: number) => Promise<User>;
}
