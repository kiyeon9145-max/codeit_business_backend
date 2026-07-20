import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../generated/prisma/client.js";
import type { IMemoRepo } from "../../application/contracts/memo-repo.contract.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prismaClient = new PrismaClient({ adapter });

export const createMemoRepo = (): IMemoRepo => {
  const findAll = async (authorId: number) => {
    return prismaClient.article.findMany({
      where: { authorId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { recommendedBy: true },
        },
      },
    });
  };

  const findById = async (id: number) => {
    return prismaClient.article.findUnique({
      where: { id },
      include: {
        _count: {
          select: { recommendedBy: true },
        },
      },
    });
  };

  const create = async (data: {
    title: string;
    content: string;
    authorId: number;
  }) => {
    return prismaClient.article.create({
      data,
    });
  };

  const update = async (
    id: number,
    data: { title?: string; content?: string },
  ) => {
    return prismaClient.article.update({
      where: { id },
      data,
    });
  };

  const delete_ = async (id: number) => {
    return prismaClient.article.delete({
      where: { id },
    });
  };

  return { findAll, findById, create, update, delete: delete_ };
};
