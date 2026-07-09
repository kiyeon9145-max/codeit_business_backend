import bcrypt from "bcrypt";
import type { IBcryptContract } from "../../application/contracts/bcrypt.contract.js";

export const createBcryptUtil = (): IBcryptContract => {
  const hash = async (params: { password: string; saltRounds: number }) => {
    return bcrypt.hash(params.password, params.saltRounds);
  };

  const compare = async (params: {
    password: string;
    hashedPassword: string;
  }) => {
    return bcrypt.compare(params.password, params.hashedPassword);
  };

  return { hash, compare };
};

export const bcryptUtil = createBcryptUtil();
