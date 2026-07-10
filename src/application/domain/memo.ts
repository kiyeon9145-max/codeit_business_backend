import type { Article, User } from "../../generated/prisma/client.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js";

const FORBIDDEN_WORD = "금칙어";

type MemoContent = {
  title: string;
  content: string;
};

export const validateMemoContent = (data: MemoContent) => {
  if (
    data.title.includes(FORBIDDEN_WORD) ||
    data.content.includes(FORBIDDEN_WORD)
  ) {
    throw new BusinessException("부적절한 단어가 포함되어 있습니다.");
  }
};

export const validateMemoAuthor = (user: User | null) => {
  if (!user) {
    throw new BusinessException("존재하지 않는 유저입니다.");
  }
};

export const validateMemoOwner = (memo: Article | null, userId: number) => {
  if (!memo || memo.authorId !== userId) {
    throw new BusinessException("존재하지 않는 메모입니다.");
  }
};
