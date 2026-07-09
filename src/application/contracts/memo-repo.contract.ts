import type { Article } from "../../generated/prisma/client.js";

export interface IMemoRepo {
  findAll: (authorId: number) => Promise<Article[]>;
  findById: (id: number) => Promise<Article | null>;
  create: (data: {
    title: string;
    content: string;
    authorId: number;
  }) => Promise<Article>;
  update: (
    id: number,
    data: { title?: string; content?: string },
  ) => Promise<Article>;
  delete: (id: number) => Promise<Article>;
}
