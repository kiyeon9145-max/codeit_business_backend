import z from "zod";
import type { IMemoSchema } from "../contracts/memo-schema.contract.js";

export const createMemoDataSchema = z.object({
  title: z
    .string()
    .min(1, "제목은 최소 1글자 이상입니다.")
    .max(100, "제목은 최대 100자까지 입력할 수 있습니다."),
  content: z
    .string()
    .min(1, "내용은 최소 1글자 이상입니다.")
    .max(1000, "내용은 최대 1000자까지 입력할 수 있습니다."),
});

export const updateMemoDataSchema = z.object({
  title: z
    .string()
    .min(1, "제목은 최소 1글자 이상입니다.")
    .max(100, "제목은 최대 100자까지 입력할 수 있습니다."),
  content: z
    .string()
    .min(1, "내용은 최소 1글자 이상입니다.")
    .max(1000, "내용은 최대 1000자까지 입력할 수 있습니다."),
});

export const memoIdParamsSchema = z.object({
  memoId: z.coerce
    .number()
    .int("메모 ID는 정수여야 합니다.")
    .positive("메모 ID는 양수여야 합니다."),
});

export type CreateMemoData = z.infer<typeof createMemoDataSchema>;
export type UpdateMemoData = z.infer<typeof updateMemoDataSchema>;
export type MemoIdParams = z.infer<typeof memoIdParamsSchema>;

export const memoSchema: IMemoSchema = {
  createMemoDataSchema,
  updateMemoDataSchema,
  memoIdParamsSchema,
};
