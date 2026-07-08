import { Router, Request, Response } from "express";
import type { UserService } from "../services/contracts/user-service.contract.js";

export const createUserController = (userService: UserService) => {
  const router = Router();

  router.get("/:id", async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(Number(id));
      return res.json({ user });
    } catch (error) {
      return res.status(404).json({ message: (error as Error).message });
    }
  });

  router.get("/email/:email", async (req: Request, res: Response) => {
    try {
      const { email } = req.params;
      const user = await userService.getUserByEmail(email);
      return res.json({ user });
    } catch (error) {
      return res.status(404).json({ message: (error as Error).message });
    }
  });

  return router;
};
