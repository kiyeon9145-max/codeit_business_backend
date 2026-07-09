import type { IMemoRepo } from "../contracts/memo-repo.contract.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import {
  validateMemoAuthor,
  validateMemoContent,
} from "../domain/memo.js";

export const createMemoService = (memoRepo: IMemoRepo, userRepo: IUserRepo) => {
  const getAllMemos = async (userId: number) => {
    // 사용자의 모든 메모 조회
    const memos = await memoRepo.findAll(userId);
    return memos;
  };

  const createMemo = async (
    userId: number,
    data: { title: string; content: string },
  ) => {
    validateMemoContent(data);

    // 사용자 존재 여부 검증
    const user = await userRepo.findUserById(userId);
    validateMemoAuthor(user);

    // 새로운 메모 생성
    const memo = await memoRepo.create({
      title: data.title,
      content: data.content,
      authorId: userId,
    });
    return memo;
  };

  return { getAllMemos, createMemo };
};
