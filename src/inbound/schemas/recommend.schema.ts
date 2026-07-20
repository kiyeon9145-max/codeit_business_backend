import z from "zod";
import type { IRecommendSchema } from "../contracts/recommend-schema.contract.js";

export const recommendArticleParamsSchema = z.object({
  articleId: z.coerce
    .number()
    .int("게시글 ID는 정수여야 합니다.")
    .positive("게시글 ID는 양수여야 합니다."),
});

export const deleteRecommendParamsSchema = z.object({
  recommendId: z.coerce
    .number()
    .int("추천 ID는 정수여야 합니다.")
    .positive("추천 ID는 양수여야 합니다."),
});

export type RecommendArticleParams = z.infer<
  typeof recommendArticleParamsSchema
>;
export type DeleteRecommendParams = z.infer<typeof deleteRecommendParamsSchema>;

export const recommendSchema: IRecommendSchema = {
  recommendArticleParamsSchema,
  deleteRecommendParamsSchema,
};
