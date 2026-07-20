import type { z } from "zod";
import type {
  RecommendArticleParams,
  DeleteRecommendParams,
} from "../schemas/recommend.schema.js";

export interface IRecommendSchema {
  recommendArticleParamsSchema: z.ZodType<RecommendArticleParams>;
  deleteRecommendParamsSchema: z.ZodType<DeleteRecommendParams>;
}
