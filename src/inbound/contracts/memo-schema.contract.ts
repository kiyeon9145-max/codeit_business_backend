import type { z } from "zod";
import type {
  CreateMemoData,
  MemoIdParams,
  UpdateMemoData,
} from "../schemas/memo.schema.js";

export interface IMemoSchema {
  createMemoDataSchema: z.ZodType<CreateMemoData>;
  updateMemoDataSchema: z.ZodType<UpdateMemoData>;
  memoIdParamsSchema: z.ZodType<MemoIdParams>;
}
