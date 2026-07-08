import { Router, Request, Response } from "express";
import { z } from "zod";
import type { AuthService } from "../services/auth.service.js";

const signInDataSchema = z.object({
  email: z.email("이메일 형식이 올바르지 않습니다."),
  password: z.string().min(4, "비밀번호는 최소 4자 이상입니다."),
});

const signUpDataSchema = z.object({
  email: z.email("이메일 형식이 올바르지 않습니다."),
  password: z.string().min(4, "비밀번호는 최소 4자 이상입니다."),
  username: z.string().min(1, "사용자명을 입력해주세요."),
});

export const createAuthController = (authService: AuthService) => {
  const router = Router();

  router.post("/signin", async (req: Request, res: Response) => {
    const { success, data, error } = signInDataSchema.safeParse(req.body);
    if (success === false) {
      return res.status(401).json({ message: z.prettifyError(error) });
    }

    try {
      const token = await authService.signInService(data);
      return res.json({ token });
    } catch (error) {
      return res.status(401).json({ message: (error as Error).message });
    }
  });

  router.post("/signup", async (req: Request, res: Response) => {
    const { success, data, error } = signUpDataSchema.safeParse(req.body);
    if (success === false) {
      return res.status(400).json({ message: z.prettifyError(error) });
    }

    try {
      const token = await authService.signUpService(data);
      return res.json({ token });
    } catch (error) {
      return res.status(400).json({ message: (error as Error).message });
    }
  });

  router.post("/signout", (req: Request, res: Response) => {
    return res.json({});
  });

  return router;
};
