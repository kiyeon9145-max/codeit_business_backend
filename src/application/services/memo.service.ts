import { BusinessException } from "../../shared/exception.ts/business.exception.js";
import type { IMemoRepo } from "../contracts/memo-repo.contract.js";
import type { IMemoService } from "../contracts/memo-service.contract.js";

export const createMemoService = (memoRepo: IMemoRepo): IMemoService => {
  const getAllMemos = async () => {
    return memoRepo.findAll();
  };

  const getMemoById = async (id: number) => {
    const memo = await memoRepo.findById(id);
    if (!memo) {
      throw new BusinessException("메모를 찾을 수 없습니다");
    }
    return memo;
  };

  const createMemo = async (data: { title: string; content: string; authorId: number }) => {
    // 입력값 검증
    if (!data.title || data.title.trim() === "") {
      throw new BusinessException("제목을 입력해주세요");
    }
    if (!data.content || data.content.trim() === "") {
      throw new BusinessException("내용을 입력해주세요");
    }

    return memoRepo.create(data);
  };

  const updateMemo = async (id: number, data: { title?: string; content?: string }) => {
    // 해당 메모가 존재하는지 확인
    await getMemoById(id);

    // title이 있으면 공백 검증
    if (data.title !== undefined && data.title.trim() === "") {
      throw new BusinessException("제목을 입력해주세요");
    }

    // content가 있으면 공백 검증
    if (data.content !== undefined && data.content.trim() === "") {
      throw new BusinessException("내용을 입력해주세요");
    }

    // 변경할 데이터가 없으면 에러
    if (!data.title && !data.content) {
      throw new BusinessException("수정할 내용이 없습니다");
    }

    return memoRepo.update(id, data);
  };

  const deleteMemo = async (id: number) => {
    // 해당 메모가 존재하는지 확인
    await getMemoById(id);

    return memoRepo.delete(id);
  };

  return { getAllMemos, getMemoById, createMemo, updateMemo, deleteMemo };
};
