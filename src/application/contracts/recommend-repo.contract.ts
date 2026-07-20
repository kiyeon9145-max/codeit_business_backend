import type { UserRecommendArticle } from "../../generated/prisma/client.js";

export interface IRecommendRepo {
  create: (data: {
    userId: number;
    articleId: number;
  }) => Promise<UserRecommendArticle>;
  findByUserAndArticle: (
    userId: number,
    articleId: number,
  ) => Promise<UserRecommendArticle | null>;
  findById: (id: number) => Promise<UserRecommendArticle | null>;
  delete: (id: number) => Promise<UserRecommendArticle>;
}
