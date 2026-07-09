import { Request, Response, NextFunction, Router } from "express";
import { createAuthMiddleware } from "../middlewares/auth.middleware.js";
import { email } from "zod";
import { IUserService } from "../../application/contracts/user-service.contract.js";
import { User } from "../../generated/prisma/client.js";

export const createUserController = (findUserById: (id: number) => Promise<User | null>, authMiddleware: (req: Request, res: Response, next: NextFunction) => void, userService: IUserService) => {
  const router = Router();

  router.get(
    "/me",
    createAuthMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      req.userId
      res.json({ email: "hahaha" });
    },
  );

  return router;
};

