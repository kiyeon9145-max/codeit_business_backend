import { prismaClient } from "./memo.repo.js";
import type { IRecommendRepo } from "../../application/contracts/recommend-repo.contract.js";

export const createRecommendRepo = (): IRecommendRepo => {
  const create = async (data: { userId: number; articleId: number }) => {
    return prismaClient.userRecommendArticle.create({
      data,
    });
  };

  const findByUserAndArticle = async (userId: number, articleId: number) => {
    return prismaClient.userRecommendArticle.findUnique({
      where: {
        userId_articleId: { userId, articleId },
      },
    });
  };

  const findById = async (id: number) => {
    return prismaClient.userRecommendArticle.findUnique({
      where: { id },
    });
  };

  const delete_ = async (id: number) => {
    return prismaClient.userRecommendArticle.delete({
      where: { id },
    });
  };

  return { create, findByUserAndArticle, findById, delete: delete_ };
};
