import { jest, describe, test, expect } from "@jest/globals";
import { createUserService } from "./user.service.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

describe("사용자 조회", () => {
  test("userId가 주어졌을 때 해당 사용자의 정보를 반환한다", async () => {
    const fakeUser = {
      id: 1,
      email: "user@example.com",
      password: "hashed_password",
      username: "testuser",
    };

    const fakeUserRepo: IUserRepo = {
      findUserById: jest
        .fn<IUserRepo["findUserById"]>()
        .mockResolvedValue(fakeUser),
      findUserByEmail: jest
        .fn<IUserRepo["findUserByEmail"]>()
        .mockResolvedValue(null),
      createUser: jest
        .fn<IUserRepo["createUser"]>()
        .mockResolvedValue({} as never),
    };

    const { getMe } = createUserService(fakeUserRepo);
    const user = await getMe(1);

    expect(user).toBe(fakeUser);
    expect(fakeUserRepo.findUserById).toHaveBeenCalledWith(1);
  });

  test("사용자를 찾을 수 없으면 비즈니스 예외를 던진다", async () => {
    const fakeUserRepo: IUserRepo = {
      findUserById: jest
        .fn<IUserRepo["findUserById"]>()
        .mockResolvedValue(null),
      findUserByEmail: jest
        .fn<IUserRepo["findUserByEmail"]>()
        .mockResolvedValue(null),
      createUser: jest
        .fn<IUserRepo["createUser"]>()
        .mockResolvedValue({} as never),
    };

    const { getMe } = createUserService(fakeUserRepo);

    await expect(getMe(999)).rejects.toThrow("존재하지 않는 유저입니다.");
    await expect(getMe(999)).rejects.toThrow(BusinessException);
    expect(fakeUserRepo.findUserById).toHaveBeenCalledWith(999);
  });
});
