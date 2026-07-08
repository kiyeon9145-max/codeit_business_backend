import bcrypt from "bcrypt";
import type { BcryptContract } from "../services/contracts/bcrypt.contract.js";

export const createBcryptUtil = (): BcryptContract => {
  const hash = async (data: string | Buffer, saltOrRounds: number) => {
    return bcrypt.hash(data, saltOrRounds);
  };

  const compare = async (data: string | Buffer, encrypted: string) => {
    return bcrypt.compare(data, encrypted);
  };

  return { hash, compare };
};
