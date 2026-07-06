import { Router } from "express";

const router = Router();

router.post("/signin", (req: Request, res: Response) => {
  const token = crypto.randomUUID();
  res.json({ token });
});
router.post("/api/signout", (req: Request, res: Response) => {
  return res.json({});
});

export default router;
