import { Router, Request, Response } from "express";
import { z } from "zod";
import { createAuthService } from "../services/auth.service.js";
import { createUserRepo } from "../repos/user.repo.js";
import { createJwtUtil } from "../utils/jwt.util.js";
import { prismaClient } from "../lib/prisma-client.js";

const router = Router();

const { findUserByEmail } = createUserRepo(prismaClient);
const { signJwt } = createJwtUtil(process.env.JWT_SECRET as string);
const { signInService } = createAuthService(findUserByEmail, signJwt);

const signInDataSchema = z.object({
  email: z.email("이메일 형식이 올바르지 않습니다."),
  password: z.string().min(4, "비밀번호는 최소 4자 이상입니다."),
});

router.post("/signin", async (req: Request, res: Response) => {
  // 요청 검증
  const { success, data, error } = signInDataSchema.safeParse(req.body);
  if (success === false) {
    return res.status(401).json({ message: z.prettifyError(error) });
  }

  try {
    // 서비스 호출
    const token = await signInService(data);

    // 응답 전송
    return res.json({ token });
  } catch (error) {
    return res.status(401).json({ message: (error as Error).message });
  }
});
router.post("/signout", (req: Request, res: Response) => {
  return res.json({});
});

export default router;