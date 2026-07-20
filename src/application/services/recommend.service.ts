import type { IRecommendRepo } from "../contracts/recommend-repo.contract.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import { validateMemoAuthor } from "../domain/memo.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

export const createRecommendService = (
  recommendRepo: IRecommendRepo,
  userRepo: IUserRepo,
) => {
  const recommendArticle = async (userId: number, articleId: number) => {
    // 사용자 존재 여부 검증
    const user = await userRepo.findUserById(userId);
    validateMemoAuthor(user);

    // 이미 추천한 게시글인지 확인
    const existingRecommend = await recommendRepo.findByUserAndArticle(
      userId,
      articleId,
    );
    if (existingRecommend) {
      throw new BusinessException("이미 추천한 게시글입니다.");
    }

    // 추천 생성
    const recommend = await recommendRepo.create({
      userId,
      articleId,
    });
    return recommend;
  };

  return { recommendArticle };
};
