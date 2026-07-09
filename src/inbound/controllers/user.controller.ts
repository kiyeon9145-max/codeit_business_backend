import { Request, Response, NextFunction, Router } from "express";
import { IUserService } from "../../application/contracts/user-service.contract.js";

export const createUserController = (userService: IUserService, authMiddleware: (req: Request, res: Response, next: NextFunction) => void) => {
  const router = Router();

  router.get(
    "/me",
    authMiddleware,
    async (req: Request, res: Response) => {
      // 인증된 사용자의 정보 조회
      const user = await userService.getMe(req.userId!);
      res.json(user);
    },
  );

  return router;
};

