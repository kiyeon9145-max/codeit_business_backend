import { jest, describe, test, expect } from "@jest/globals";
import { createRecommendService } from "./recommend.service.js";
import type { IRecommendRepo } from "../contracts/recommend-repo.contract.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";

describe("RecommendService", () => {
  describe("recommendArticle", () => {
    test("사용자가 게시글을 추천하고 추천 정보를 반환한다", async () => {
      // Arrange
      const recommendedArticle = {
        id: 1,
        userId: 1,
        articleId: 5,
        createdAt: new Date(),
      };

      const fakeRecommendRepo: IRecommendRepo = {
        create: jest
          .fn<IRecommendRepo["create"]>()
          .mockResolvedValue(recommendedArticle),
        findByUserAndArticle: jest
          .fn<IRecommendRepo["findByUserAndArticle"]>()
          .mockResolvedValue(null),
        findById: jest
          .fn<IRecommendRepo["findById"]>()
          .mockResolvedValue(null),
        delete: jest
          .fn<IRecommendRepo["delete"]>()
          .mockResolvedValue(recommendedArticle),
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

      const { recommendArticle } = createRecommendService(
        fakeRecommendRepo,
        fakeUserRepo,
      );

      // Act
      const result = await recommendArticle(1, 5);

      // Assert
      expect(result).toEqual(recommendedArticle);
      expect(fakeRecommendRepo.findByUserAndArticle).toHaveBeenCalledWith(1, 5);
      expect(fakeRecommendRepo.create).toHaveBeenCalledWith({
        userId: 1,
        articleId: 5,
      });
    });
  });
});
