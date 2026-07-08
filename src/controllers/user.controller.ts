import { Router, Request, Response } from "express";

export const createUserController = () => {
  const router = Router();

  router.get("/me", (req: Request, res: Response) => {
    return res.json({
      me: {
        username: "Harry Potter",
      },
    });
  });

  return router;
};
