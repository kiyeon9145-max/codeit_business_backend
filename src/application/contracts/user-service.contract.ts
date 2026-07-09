import type { User } from "../../generated/prisma/client.js";

export interface IUserService {
  getUserById: (id: number) => Promise<User>;
  getUserByEmail: (email: string) => Promise<User>;
  getMe: (userId: number) => Promise<User>;
}
