import { User } from "../../generated/prisma/client.js";

export interface UserRepo {
  findUserByEmail: (email: string) => Promise<User | null>;
  findUserById: (id: number) => Promise<User | null>;
  createUser: (data: {
    email: string;
    hashedPassword: string;
    username: string;
  }) => Promise<User>;
}
