import { PrismaClient } from "../generated/prisma/client.js";
import { UserRepo } from "../services/contracts/user-repo.contract.js";

export const createUserRepo = (prismaClient: PrismaClient): UserRepo => {
  const findUserByEmail = async (email: string) => {
    const foundUser = await prismaClient.user.findUnique({
      where: {
        email: email,
      },
    });
    return foundUser;
  };

  return { findUserByEmail };
};
