import { Router, Request, Response } from "express";
import { z } from "zod";
import type { MemoService } from "../services/contracts/memo-service.contract.js";

const createMemoSchema = z.object({
  title: z.string().min(1, "제목을 입력해주세요"),
  content: z.string().min(1, "내용을 입력해주세요"),
});

const updateMemoSchema = z.object({
  title: z.string().min(1, "제목을 입력해주세요").optional(),
  content: z.string().min(1, "내용을 입력해주세요").optional(),
});

export const createMemoController = (memoService: MemoService) => {
  const router = Router();

  router.get("/", async (req: Request, res: Response) => {
    try {
      const memos = await memoService.getAllMemos();
      return res.json({ memos });
    } catch (error) {
      return res.status(500).json({ message: (error as Error).message });
    }
  });

  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const memo = await memoService.getMemoById(Number(id));
      return res.json({ memo });
    } catch (error) {
      return res.status(404).json({ message: (error as Error).message });
    }
  });

  router.post("/", async (req: Request, res: Response) => {
    const { success, data, error } = createMemoSchema.safeParse(req.body);
    if (success === false) {
      return res.status(400).json({ message: z.prettifyError(error) });
    }

    try {
      // 임시로 authorId를 1로 설정 (인증 구현 후 수정)
      const memo = await memoService.createMemo({
        ...data,
        authorId: 1,
      });
      return res.status(201).json({ memo });
    } catch (error) {
      return res.status(400).json({ message: (error as Error).message });
    }
  });

  router.patch("/:id", async (req: Request, res: Response) => {
    const { success, data, error } = updateMemoSchema.safeParse(req.body);
    if (success === false) {
      return res.status(400).json({ message: z.prettifyError(error) });
    }

    try {
      const { id } = req.params;
      const memo = await memoService.updateMemo(Number(id), data);
      return res.json({ memo });
    } catch (error) {
      return res.status(400).json({ message: (error as Error).message });
    }
  });

  router.delete("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const memo = await memoService.deleteMemo(Number(id));
      return res.json({ memo });
    } catch (error) {
      return res.status(404).json({ message: (error as Error).message });
    }
  });

  return router;
};
