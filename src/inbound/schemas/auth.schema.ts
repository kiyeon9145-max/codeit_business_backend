import { z } from "zod";

export const signInDataSchema = z.object({
  email: z.string().email("유효한 이메일 형식이 아닙니다"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
});

export const signUpDataSchema = z.object({
  email: z.string().email("유효한 이메일 형식이 아닙니다"),
  password: z.string().min(1, "비밀번호를 입력해주세요"),
  username: z.string().min(1, "사용자명을 입력해주세요"),
});
