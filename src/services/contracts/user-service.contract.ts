import type { User } from "../../generated/prisma/client.js";

export interface UserService {
  getUserById: (id: number) => Promise<User>;
  getUserByEmail: (email: string) => Promise<User>;
}
