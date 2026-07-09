import { Request, Response, NextFunction, Router } from "express";
import { createAuthMiddleware } from "../middlewares/auth.middleware.js";
import { email } from "zod";
import { IUserService } from "../../application/contracts/user-service.contract.js";

export const createUserController = (userService: IUserService) => {
  const router = Router();

  router.get(
    "/me",
    createAuthMiddleware,
    async (req: Request, res: Response, next: NextFunction) => {
      console.log(req.headers);
      res.json({email: "hahaha"});
    },
  )

  return router;
};


