import type { IMemoRepo } from "../contracts/memo-repo.contract.js";
import type { IUserRepo } from "../contracts/user-repo.contract.js";
import {
  validateMemoAuthor,
  validateMemoContent,
  validateMemoOwner,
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
    // 메모 제목과 내용을 검증합니다.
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

  const updateMemo = async (
    userId: number,
    memoId: number,
    data: { title: string; content: string },
  ) => {
    // 메모 제목과 내용을 검증합니다.
    validateMemoContent(data);

    // 수정 가능한 메모인지 검증합니다.
    const memo = await memoRepo.findById(memoId);
    validateMemoOwner(memo, userId);

    // 메모를 수정하고 반환합니다.
    const updatedMemo = await memoRepo.update(memoId, data);
    return updatedMemo;
  };

  const deleteMemo = async (userId: number, memoId: number) => {
    // 삭제 가능한 메모인지 검증합니다.
    const memo = await memoRepo.findById(memoId);
    validateMemoOwner(memo, userId);

    // 메모를 삭제하고 반환합니다.
    const deletedMemo = await memoRepo.delete(memoId);
    return deletedMemo;
  };

  return { getAllMemos, createMemo, updateMemo, deleteMemo };
};
