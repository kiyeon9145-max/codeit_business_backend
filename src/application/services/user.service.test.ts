import { jest, describe, test, expect } from "@jest/globals";
import { createUserService } from "./user.service.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import type { User } from "../../generated/prisma/client.js";

describe("사용자 서비스 테스트", () => {
  describe("getUserById", () => {
    test("ID로 사용자를 찾아 반환한다", async () => {
      const fakeUser: User = {
        id: 1,
        email: "test@example.com",
        password: "hashedPassword",
        username: "testuser",
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest.fn<IUserRepo["findUserByEmail"]>(),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(fakeUser),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);
      const result = await userService.getUserById(1);

      expect(result).toEqual(fakeUser);
      expect(fakeUserRepo.findUserById).toHaveBeenCalledWith(1);
    });

    test("사용자가 없으면 에러를 던진다", async () => {
      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest.fn<IUserRepo["findUserByEmail"]>(),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);

      await expect(userService.getUserById(999)).rejects.toThrow(
        "사용자를 찾을 수 없습니다",
      );
    });
  });

  describe("getUserByEmail", () => {
    test("이메일로 사용자를 찾아 반환한다", async () => {
      const fakeUser: User = {
        id: 1,
        email: "test@example.com",
        password: "hashedPassword",
        username: "testuser",
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(fakeUser),
        findUserById: jest.fn<IUserRepo["findUserById"]>(),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);
      const result = await userService.getUserByEmail("test@example.com");

      expect(result).toEqual(fakeUser);
      expect(fakeUserRepo.findUserByEmail).toHaveBeenCalledWith(
        "test@example.com",
      );
    });

    test("사용자가 없으면 에러를 던진다", async () => {
      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest.fn<IUserRepo["findUserById"]>(),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);

      await expect(
        userService.getUserByEmail("notfound@example.com"),
      ).rejects.toThrow("사용자를 찾을 수 없습니다");
    });

    test("이메일이 없으면 에러를 던진다", async () => {
      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest.fn<IUserRepo["findUserByEmail"]>(),
        findUserById: jest.fn<IUserRepo["findUserById"]>(),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);

      await expect(userService.getUserByEmail("")).rejects.toThrow(
        "이메일을 입력해주세요",
      );
    });

    test("이메일이 공백만 있으면 에러를 던진다", async () => {
      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest.fn<IUserRepo["findUserByEmail"]>(),
        findUserById: jest.fn<IUserRepo["findUserById"]>(),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);

      await expect(userService.getUserByEmail("   ")).rejects.toThrow(
        "이메일을 입력해주세요",
      );
    });

    test("repo.findUserByEmail이 실패하면 예외를 전파한다", async () => {
      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockRejectedValue(new Error("DB 오류")),
        findUserById: jest.fn<IUserRepo["findUserById"]>(),
        createUser: jest.fn<IUserRepo["createUser"]>(),
      };

      const userService = createUserService(fakeUserRepo);

      await expect(
        userService.getUserByEmail("test@example.com"),
      ).rejects.toThrow("DB 오류");
    });
  });
});
