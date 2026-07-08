import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { createAuthController } from "./controllers/auth.controller.js";
import { createMemoController } from "./controllers/memo.controller.js";
import { createUserController } from "./controllers/user.controller.js";
import { createAuthService } from "./services/auth.service.js";
import { createUserRepo } from "./repos/user.repo.js";
import { signJwt } from "./utils/jwt.util.js";
import { createBcryptUtil } from "./utils/bcrypt.util.js";

const { findUserByEmail, createUser } = createUserRepo();
const bcryptUtil = createBcryptUtil();
const authService = createAuthService(findUserByEmail, signJwt, bcryptUtil, createUser);
const authController = createAuthController(authService);
const userController = createUserController();
const memoController = createMemoController();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authController);
app.use("/api/users", userController);
app.use("/api/memos", memoController);

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err) {
    res.status(500).json({ message: "알 수 없는 에러가 발생했어요" });
  }
});

app.listen(3000, () => {
  console.log(`Example app listening on port ${3000}`);
});