import { jest, describe, test, expect } from "@jest/globals";
import { createMemoService } from "./memo.service.js";
import type { IMemoRepo } from "../contracts/memo-repo.contract.js";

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

      const { getAllMemos } = createMemoService(fakeMemoRepo);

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

      const { createMemo } = createMemoService(fakeMemoRepo);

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
  });
});
