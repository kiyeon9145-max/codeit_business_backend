import type { UserRecommendArticle } from "../../generated/prisma/client.js";

export interface IRecommendService {
  recommendArticle: (
    userId: number,
    articleId: number,
  ) => Promise<UserRecommendArticle>;
}
