import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";
import type { IUserRepo } from "../../application/contracts/user-repo.contract.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prismaClient = new PrismaClient({ adapter });

export const createUserRepo = (): IUserRepo => {
  const findUserByEmail = async (email: string) => {
    const foundUser = await prismaClient.user.findUnique({
      where: { email: email },
    });

    return foundUser;
  };

  const findUserById = async (id: number) => {
    const foundUser = await prismaClient.user.findUnique({
      where: { id },
    });

    return foundUser;
  };

  const createUser = async (params: {
    email: string;
    password: string;
    username: string;
  }) => {
    const newUser = await prismaClient.user.create({
      data: {
        email: params.email,
        password: params.password,
        username: params.username,
      },
    });
    return newUser;
  };

  return { findUserByEmail, findUserById, createUser };
};
