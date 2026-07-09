import { BusinessException } from "../../shared/exception.ts/business.exception.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import type { IUserService } from "../contracts/user-service.contract.js"; 

export const createUserService = (userRepo: IUserRepo): IUserService => {
  const getUserById = async (id: number) => {
    const user = await userRepo.findUserById(id);
    if (!user) {
      throw new BusinessException("사용자를 찾을 수 없습니다");
    }
    return user;
  };

  const getUserByEmail = async (email: string) => {
    if (!email || email.trim() === "") {
      throw new BusinessException("이메일을 입력해주세요");
    }

    const user = await userRepo.findUserByEmail(email);
    if (!user) {
      throw new BusinessException("사용자를 찾을 수 없습니다");
    }
    return user;
  };

  return { getUserById, getUserByEmail };
};
