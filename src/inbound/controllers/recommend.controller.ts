import { Router, Request, Response } from "express";
import { z } from "zod";
import type { IRecommendService } from "../../application/contracts/recommend-service.contract.js";
import type { IRecommendSchema } from "../contracts/recommend-schema.contract.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

export const createRecommendController = (
  recommendService: IRecommendService,
  recommendSchema: IRecommendSchema,
  authMiddleware: (req: Request, res: Response, next: () => void) => void,
) => {
  const router = Router();

  router.post(
    "/articles/:articleId/recommend",
    authMiddleware,
    async (req: Request, res: Response) => {
      // 요청 파라미터를 게시글 ID 스키마로 검증합니다.
      const paramsResult = recommendSchema.recommendArticleParamsSchema.safeParse(
        req.params,
      );
      if (paramsResult.success === false) {
        throw new BusinessException(z.prettifyError(paramsResult.error));
      }

      // 게시글을 추천합니다.
      const recommend = await recommendService.recommendArticle(
        req.userId!,
        paramsResult.data.articleId,
      );
      res.json(recommend);
    },
  );

  return router;
};
