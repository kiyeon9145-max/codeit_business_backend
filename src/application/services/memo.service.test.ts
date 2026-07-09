import { jest, describe, test, expect } from "@jest/globals";
import { createMemoService } from "./memo.service.js";
import type { IMemoRepo } from "../contracts/memo-repo.contract.js";
import type { Article } from "../../generated/prisma/client.js";

describe("메모 서비스 테스트", () => {
  describe("getAllMemos", () => {
    test("모든 메모를 반환한다", async () => {
      const fakeMemos: Article[] = [
        {
          id: 1,
          title: "메모 1",
          content: "내용 1",
          authorId: 1,
          createdAt: new Date(),
        },
        {
          id: 2,
          title: "메모 2",
          content: "내용 2",
          authorId: 1,
          createdAt: new Date(),
        },
      ];

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue(fakeMemos),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.getAllMemos();

      expect(result).toEqual(fakeMemos);
      expect(fakeMemoRepo.findAll).toHaveBeenCalledTimes(1);
    });
  });

  describe("getMemoById", () => {
    test("ID로 메모를 찾아 반환한다", async () => {
      const fakeMemo: Article = {
        id: 1,
        title: "메모 1",
        content: "내용 1",
        authorId: 1,
        createdAt: new Date(),
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(fakeMemo),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.getMemoById(1);

      expect(result).toEqual(fakeMemo);
      expect(fakeMemoRepo.findById).toHaveBeenCalledWith(1);
    });

    test("메모가 없으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(memoService.getMemoById(999)).rejects.toThrow(
        "메모를 찾을 수 없습니다",
      );
    });

    test("repo.findById()가 실패하면 예외를 전파한다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockRejectedValue(new Error("DB 오류")),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(memoService.getMemoById(1)).rejects.toThrow("DB 오류");
    });
  });

  describe("createMemo", () => {
    test("메모를 생성하고 반환한다", async () => {
      const newMemo: Article = {
        id: 1,
        title: "새 메모",
        content: "새 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockResolvedValue(newMemo),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.createMemo({
        title: "새 메모",
        content: "새 내용",
        authorId: 1,
      });

      expect(result).toEqual(newMemo);
      expect(fakeMemoRepo.create).toHaveBeenCalledWith({
        title: "새 메모",
        content: "새 내용",
        authorId: 1,
      });
    });

    test("제목이 없으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.createMemo({
          title: "",
          content: "내용",
          authorId: 1,
        }),
      ).rejects.toThrow("제목을 입력해주세요");
    });

    test("내용이 없으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.createMemo({
          title: "제목",
          content: "",
          authorId: 1,
        }),
      ).rejects.toThrow("내용을 입력해주세요");
    });

    test("제목이 공백만 있으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.createMemo({
          title: "   ",
          content: "내용",
          authorId: 1,
        }),
      ).rejects.toThrow("제목을 입력해주세요");
    });

    test("내용이 공백만 있으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.createMemo({
          title: "제목",
          content: "   ",
          authorId: 1,
        }),
      ).rejects.toThrow("내용을 입력해주세요");
    });

    test("repo.create()가 실패하면 예외를 전파한다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest
          .fn<IMemoRepo["create"]>()
          .mockRejectedValue(new Error("DB 오류")),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.createMemo({
          title: "제목",
          content: "내용",
          authorId: 1,
        }),
      ).rejects.toThrow("DB 오류");
    });
  });

  describe("updateMemo", () => {
    test("메모를 수정하고 반환한다", async () => {
      const existingMemo: Article = {
        id: 1,
        title: "기존 메모",
        content: "기존 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const updatedMemo: Article = {
        ...existingMemo,
        title: "수정된 메모",
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(existingMemo),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(updatedMemo),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.updateMemo(1, {
        title: "수정된 메모",
      });

      expect(result).toEqual(updatedMemo);
      expect(fakeMemoRepo.update).toHaveBeenCalledWith(1, {
        title: "수정된 메모",
      });
    });

    test("메모가 없으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.updateMemo(999, { title: "수정" }),
      ).rejects.toThrow("메모를 찾을 수 없습니다");
    });

    test("title과 content가 모두 undefined이면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "메모",
            content: "내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.updateMemo(1, {}),
      ).rejects.toThrow("수정할 내용이 없습니다");
    });

    test("title이 공백만 있으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "메모",
            content: "내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.updateMemo(1, { title: "   " }),
      ).rejects.toThrow("제목을 입력해주세요");
    });

    test("content가 공백만 있으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "메모",
            content: "내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.updateMemo(1, { content: "   " }),
      ).rejects.toThrow("내용을 입력해주세요");
    });

    test("title과 content 모두 undefined이면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "메모",
            content: "내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.updateMemo(1, {}),
      ).rejects.toThrow("수정할 내용이 없습니다");
    });

    test("content만 수정한다", async () => {
      const existingMemo: Article = {
        id: 1,
        title: "기존 메모",
        content: "기존 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const updatedMemo: Article = {
        ...existingMemo,
        content: "새로운 내용",
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(existingMemo),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(updatedMemo),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.updateMemo(1, {
        content: "새로운 내용",
      });

      expect(result).toEqual(updatedMemo);
      expect(fakeMemoRepo.update).toHaveBeenCalledWith(1, {
        content: "새로운 내용",
      });
    });

    test("title과 content를 모두 수정한다", async () => {
      const existingMemo: Article = {
        id: 1,
        title: "기존 메모",
        content: "기존 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const updatedMemo: Article = {
        ...existingMemo,
        title: "새 제목",
        content: "새 내용",
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(existingMemo),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockResolvedValue(updatedMemo),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.updateMemo(1, {
        title: "새 제목",
        content: "새 내용",
      });

      expect(result).toEqual(updatedMemo);
      expect(fakeMemoRepo.update).toHaveBeenCalledWith(1, {
        title: "새 제목",
        content: "새 내용",
      });
    });

    test("repo.update()가 실패하면 예외를 전파한다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "메모",
            content: "내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest
          .fn<IMemoRepo["update"]>()
          .mockRejectedValue(new Error("DB 오류")),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(
        memoService.updateMemo(1, { title: "새 제목" }),
      ).rejects.toThrow("DB 오류");
    });
  });

  describe("deleteMemo", () => {
    test("메모를 삭제하고 반환한다", async () => {
      const deletedMemo: Article = {
        id: 1,
        title: "삭제될 메모",
        content: "삭제될 내용",
        authorId: 1,
        createdAt: new Date(),
      };

      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(deletedMemo),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockResolvedValue(deletedMemo),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.deleteMemo(1);

      expect(result).toEqual(deletedMemo);
      expect(fakeMemoRepo.delete).toHaveBeenCalledWith(1);
    });

    test("메모가 없으면 에러를 던진다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue(null),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(memoService.deleteMemo(999)).rejects.toThrow(
        "메모를 찾을 수 없습니다",
      );
    });

    test("repo.delete()가 실패하면 예외를 전파한다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest.fn<IMemoRepo["findAll"]>(),
        findById: jest
          .fn<IMemoRepo["findById"]>()
          .mockResolvedValue({
            id: 1,
            title: "메모",
            content: "내용",
            authorId: 1,
            createdAt: new Date(),
          }),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest
          .fn<IMemoRepo["delete"]>()
          .mockRejectedValue(new Error("DB 오류")),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(memoService.deleteMemo(1)).rejects.toThrow("DB 오류");
    });
  });

  describe("getAllMemos - 추가 엣지 케이스", () => {
    test("메모가 없으면 빈 배열을 반환한다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockResolvedValue([]),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);
      const result = await memoService.getAllMemos();

      expect(result).toEqual([]);
      expect(fakeMemoRepo.findAll).toHaveBeenCalledTimes(1);
    });

    test("repo.findAll()이 실패하면 예외를 전파한다", async () => {
      const fakeMemoRepo: IMemoRepo = {
        findAll: jest
          .fn<IMemoRepo["findAll"]>()
          .mockRejectedValue(new Error("DB 오류")),
        findById: jest.fn<IMemoRepo["findById"]>(),
        create: jest.fn<IMemoRepo["create"]>(),
        update: jest.fn<IMemoRepo["update"]>(),
        delete: jest.fn<IMemoRepo["delete"]>(),
      };

      const memoService = createMemoService(fakeMemoRepo);

      await expect(memoService.getAllMemos()).rejects.toThrow("DB 오류");
    });
  });
});
