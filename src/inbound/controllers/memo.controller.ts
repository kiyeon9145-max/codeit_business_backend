import { Router, Request, Response } from "express";
import { z } from "zod";
import type { IMemoService } from "../../application/contracts/memo-service.contract.js";
import type { IMemoSchema } from "../contracts/memo-schema.contract.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

export const createMemoController = (
  memoService: IMemoService,
  memoSchema: IMemoSchema,
  authMiddleware: (req: Request, res: Response, next: () => void) => void,
) => {
  const router = Router();

  router.get("/", authMiddleware, async (req: Request, res: Response) => {
    // 인증된 사용자의 모든 메모 조회
    const memos = await memoService.getAllMemos(req.userId!);
    res.json(memos);
  });

  router.post("/", authMiddleware, async (req: Request, res: Response) => {
    // 요청 본문을 메모 생성 스키마로 검증합니다.
    const { success, data, error } = memoSchema.createMemoDataSchema.safeParse(
      req.body,
    );
    if (success === false) {
      throw new BusinessException(z.prettifyError(error));
    }

    // 새로운 메모 생성
    const memo = await memoService.createMemo(req.userId!, data);
    res.json(memo);
  });

  router.patch(
    "/:memoId",
    authMiddleware,
    async (req: Request, res: Response) => {
      // 요청 파라미터를 메모 ID 스키마로 검증합니다.
      const paramsResult = memoSchema.memoIdParamsSchema.safeParse(req.params);
      if (paramsResult.success === false) {
        throw new BusinessException(z.prettifyError(paramsResult.error));
      }

      // 요청 본문을 메모 수정 스키마로 검증합니다.
      const bodyResult = memoSchema.updateMemoDataSchema.safeParse(req.body);
      if (bodyResult.success === false) {
        throw new BusinessException(z.prettifyError(bodyResult.error));
      }

      // 메모를 수정합니다.
      const memo = await memoService.updateMemo(
        req.userId!,
        paramsResult.data.memoId,
        bodyResult.data,
      );
      res.json(memo);
    },
  );

  return router;
};
