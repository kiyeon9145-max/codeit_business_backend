import type { IUserRepo } from "../contracts/user-repo.contract.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

export const createUserService = (userRepo: IUserRepo) => {
  const getUserById = async (id: number) => {
    const user = await userRepo.findUserById(id);
    return user;
  };

  const getUserByEmail = async (email: string) => {
    const user = await userRepo.findUserByEmail(email);
    return user;
  };

  const getMe = async (userId: number) => {
    // 인증된 사용자의 정보 조회
    const user = await userRepo.findUserById(userId);
    if (!user) {
      throw new BusinessException("존재하지 않는 유저입니다.");
    }
    return user;
  };

  return { getUserById, getUserByEmail, getMe };
};

export type UserServiceType = ReturnType<typeof createUserService>;
