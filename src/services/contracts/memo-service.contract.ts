import type { Article } from "../../generated/prisma/client.js";

export interface MemoService {
  getAllMemos: () => Promise<Article[]>;
  getMemoById: (id: number) => Promise<Article>;
  createMemo: (data: { title: string; content: string; authorId: number }) => Promise<Article>;
  updateMemo: (id: number, data: { title?: string; content?: string }) => Promise<Article>;
  deleteMemo: (id: number) => Promise<Article>;
}
