import type { Article } from "../../generated/prisma/client.js";

export interface IMemoService {
  getAllMemos: (userId: number) => Promise<Article[]>;
  createMemo: (
    userId: number,
    data: { title: string; content: string },
  ) => Promise<Article>;
  updateMemo: (
    userId: number,
    memoId: number,
    data: { title: string; content: string },
  ) => Promise<Article>;
  deleteMemo: (userId: number, memoId: number) => Promise<Article>;
}
