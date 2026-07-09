import type { IUserRepo } from "../contracts/user-repo.contract.js";

export const createUserService = (userRepo: IUserRepo) => {
  const getMe = async (userId: number) => {
    // 인증된 사용자의 정보 조회
    const user = await userRepo.findUserById(userId);
    return user;
  };
  return { getMe };
}

export type UserServiceType = ReturnType<typeof createUserService>;