import { Router, Request, Response } from "express";
import type { IMemoService } from "../../application/contracts/memo-service.contract.js";

export const createMemoController = (
  memoService: IMemoService,
  authMiddleware: (req: Request, res: Response, next: () => void) => void,
) => {
  const router = Router();

  router.get("/", authMiddleware, async (req: Request, res: Response) => {
    // 인증된 사용자의 모든 메모 조회
    const memos = await memoService.getAllMemos(req.userId!);
    res.json(memos);
  });

  router.post("/", authMiddleware, async (req: Request, res: Response) => {
    // 새로운 메모 생성
    const memo = await memoService.createMemo(req.userId!, {
      title: req.body.title,
      content: req.body.content,
    });
    res.json(memo);
  });

  return router;
};
