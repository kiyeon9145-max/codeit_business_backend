import { Router, Request, Response, NextFunction } from "express";
import { z } from "zod";
import { createAuthService } from "../../application/services/auth.service.impl.js";
import { signInDataSchema, signUpDataSchema } from "../schemas/auth.schema.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js"; 

export const createAuthController = (
  signIn: ReturnType<typeof createAuthService>["signIn"],
  signUp: ReturnType<typeof createAuthService>["signUp"],
) => {
  const router = Router();

  router.post(
    "/signin",
    async (req: Request, res: Response, next: NextFunction) => {
      const { success, data, error } = signInDataSchema.safeParse(req.body);
      if (success === false) {
        throw new BusinessException(z.prettifyError(error));
      }

      const token = await signIn(data);

      return res.json({ token });
    },
  );

  router.post(
    "/signup",
    async (req: Request, res: Response, next: NextFunction) => {
      const { success, data, error } = signUpDataSchema.safeParse(req.body);
      if (success === false) {
        throw new BusinessException(z.prettifyError(error));
      }

      const token = await signUp(data);

      return res.json({ token });
    },
  );

  router.post("/signout", (req: Request, res: Response, next: NextFunction) => {
    return res.json({});
  });

  return router;
};