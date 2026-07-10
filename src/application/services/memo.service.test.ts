import { jest, describe, test, expect } from "@jest/globals";
import { createMemoService } from "./memo.service.js";
import type { IMemoRepo } from "../contracts/memo-repo.contract.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

describe("MemoService", () => {
  describe("getAllMemos", () => {
    test("사용자의 모든 메모를 반환한다", async () => {
      // Arrange
      const mockArticles = [
        {
          id: 1,
          title: "첫 번째 메모",
          content: "첫 번째 메모 내용",
          authorId: 1,
          createdAt: new Date(),
        },
        {
          id: 2,
          title: "두 번째 메모",
          content: "두 번째 메모 내용",
          authorId: 1,
          createdAt: new Date(),
        },
      ];

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue(mockArticles),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue(mockArticles[0]),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(mockArticles[0]),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue(mockArticles[0]),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { getAllMemos } = createMemoService(fakeMemoRepo, fakeUserRepo);

      // Act
      const result = await getAllMemos(1);

      // Assert
      expect(result).toEqual(mockArticles);
      expect(fakeMemoRepo.findAll).toHaveBeenCalledWith(1);
    });
  });

  describe("createMemo", () => {
    test("새로운 메모를 생성하고 반환한다", async () => {
      // Arrange
      const newArticle = {
        id: 1,
        title: "새 메모",
        content: "새 메모 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue(newArticle),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(newArticle),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue(newArticle),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue({
            id: 1,
            email: "user@example.com",
            password: "hashed",
            username: "testuser",
          }),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { createMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      // Act
      const result = await createMemo(1, {
        title: "새 메모",
        content: "새 메모 내용",
      });

      // Assert
      expect(result).toEqual(newArticle);
      expect(fakeMemoRepo.create).toHaveBeenCalledWith({
        title: "새 메모",
        content: "새 메모 내용",
        authorId: 1,
      });
    });

    test("제목에 금칙어가 포함되면 비즈니스 예외를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue({} as never),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue({} as never),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue({} as never),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue({
            id: 1,
            email: "user@example.com",
            password: "hashed",
            username: "testuser",
          }),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { createMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      await expect(
        createMemo(1, {
          title: "금칙어가 들어간 제목",
          content: "내용",
        }),
      ).rejects.toThrow("부적절한 단어가 포함되어 있습니다.");
      await expect(
        createMemo(1, {
          title: "금칙어가 들어간 제목",
          content: "내용",
        }),
      ).rejects.toThrow(BusinessException);
    });

    test("내용에 금칙어가 포함되면 비즈니스 예외를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue({} as never),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue({} as never),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue({} as never),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue({
            id: 1,
            email: "user@example.com",
            password: "hashed",
            username: "testuser",
          }),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { createMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      await expect(
        createMemo(1, {
          title: "제목",
          content: "금칙어 포함된 내용",
        }),
      ).rejects.toThrow("부적절한 단어가 포함되어 있습니다.");
      await expect(
        createMemo(1, {
          title: "제목",
          content: "금칙어 포함된 내용",
        }),
      ).rejects.toThrow(BusinessException);
    });

    test("사용자가 존재하지 않으면 비즈니스 예외를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue({} as never),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue({} as never),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue({} as never),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { createMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      await expect(
        createMemo(999, {
          title: "제목",
          content: "내용",
        }),
      ).rejects.toThrow("존재하지 않는 유저입니다.");
      await expect(
        createMemo(999, {
          title: "제목",
          content: "내용",
        }),
      ).rejects.toThrow(BusinessException);
    });
  });

  describe("updateMemo", () => {
    test("사용자의 메모를 수정하고 반환한다", async () => {
      // Arrange
      const updatedArticle = {
        id: 1,
        title: "수정된 메모",
        content: "수정된 메모 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>().mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "기존 메모",
            content: "기존 메모 내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue(updatedArticle),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(updatedArticle),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue(updatedArticle),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { updateMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      // Act
      const result = await updateMemo(1, 1, {
        title: "수정된 메모",
        content: "수정된 메모 내용",
      });

      // Assert
      expect(result).toEqual(updatedArticle);
      expect(fakeMemoRepo.findById).toHaveBeenCalledWith(1);
      expect(fakeMemoRepo.update).toHaveBeenCalledWith(1, {
        title: "수정된 메모",
        content: "수정된 메모 내용",
      });
    });

    test("수정하려는 메모가 존재하지 않으면 비즈니스 예외를 던진다", async () => {
      // Arrange
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>().mockResolvedValue([]),
        findById: jest.fn<IMemoRepo["findById"]>().mockResolvedValue(null),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue({} as never),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue({} as never),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue({} as never),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { updateMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      // Act & Assert
      await expect(
        updateMemo(1, 999, {
          title: "수정된 메모",
          content: "수정된 메모 내용",
        }),
      ).rejects.toThrow("존재하지 않는 메모입니다.");
      await expect(
        updateMemo(1, 999, {
          title: "수정된 메모",
          content: "수정된 메모 내용",
        }),
      ).rejects.toThrow(BusinessException);
      expect(fakeMemoRepo.update).not.toHaveBeenCalled();
    });

    test("다른 사용자의 메모를 수정하려고 하면 비즈니스 예외를 던진다", async () => {
      // Arrange
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>().mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "다른 사용자의 메모",
            content: "다른 사용자의 메모 내용",
            authorId: 2,
            createdAt: new Date(),
          }),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue({} as never),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue({} as never),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue({} as never),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { updateMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      // Act & Assert
      await expect(
        updateMemo(1, 1, {
          title: "수정된 메모",
          content: "수정된 메모 내용",
        }),
      ).rejects.toThrow("존재하지 않는 메모입니다.");
      await expect(
        updateMemo(1, 1, {
          title: "수정된 메모",
          content: "수정된 메모 내용",
        }),
      ).rejects.toThrow(BusinessException);
      expect(fakeMemoRepo.update).not.toHaveBeenCalled();
    });
  });

  describe("deleteMemo", () => {
    test("사용자의 메모를 삭제하고 반환한다", async () => {
      // Arrange
      const deletedArticle = {
        id: 1,
        title: "삭제할 메모",
        content: "삭제할 메모 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>().mockResolvedValue([]),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(deletedArticle),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue(deletedArticle),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(deletedArticle),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue(deletedArticle),
      };

      const fakeUserRepo: IUserRepo = {
        findUserByEmail: jest
          .fn<IUserRepo["findUserByEmail"]>()
          .mockResolvedValue(null),
        findUserById: jest
          .fn<IUserRepo["findUserById"]>()
          .mockResolvedValue(null),
        createUser: jest
          .fn<IUserRepo["createUser"]>()
          .mockResolvedValue({} as never),
      };

      const { deleteMemo } = createMemoService(fakeMemoRepo, fakeUserRepo);

      // Act
      const result = await deleteMemo(1, 1);

      // Assert
      expect(result).toEqual(deletedArticle);
      expect(fakeMemoRepo.findById).toHaveBeenCalledWith(1);
      expect(fakeMemoRepo.delete).toHaveBeenCalledWith(1);
    });
  });
});
