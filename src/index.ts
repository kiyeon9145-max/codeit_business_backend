import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";
import { createAuthController } from "./controllers/auth.controller.js";
import { createMemoController } from "./controllers/memo.controller.js";
import { createUserController } from "./controllers/user.controller.js";
import { createAuthService } from "./services/auth.service.js";
import { createMemoService } from "./services/memo.service.js";
import { createUserService } from "./services/user.service.js";
import { createUserRepo } from "./repos/user.repo.js";
import { createMemoRepo } from "./repos/memo.repo.js";
import { signJwt } from "./utils/jwt.util.js";
import { createBcryptUtil } from "./utils/bcrypt.util.js";
import { BusinessException } from "./shared/business.exception.js";
import { TechnicalException } from "./shared/technical.exception.js";

const userRepo = createUserRepo();
const { findUserByEmail, createUser, findUserById } = userRepo;
const bcryptUtil = createBcryptUtil();
const authService = createAuthService(findUserByEmail, signJwt, bcryptUtil, createUser);
const authController = createAuthController(authService);

const memoRepo = createMemoRepo();
const memoService = createMemoService(memoRepo);
const memoController = createMemoController(memoService);

const userService = createUserService(userRepo);
const userController = createUserController(userService);

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"))

app.use("/api/auth", authController);
app.use("/api/users", userController);
app.use("/api/memos", memoController);

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err) {
    if (err instanceof BusinessException) {
      // 고객에게는 정직하게 문제 상황을 알려드리자.
      // 개발자에게는 안보낼거고
      res.status(401).json({message: "알 수 없는 에러가 발생했어요."})
    } else if (err instanceof TechnicalException) {
      // 고객에게는 대충 알려드리고
      // 개발자에게는 긴급 요청 보낸다.
      // 오픈소스: sentry => 사내 슬랙으로 에러가 띠릭
      res.status(500).json({ message: "알 수 없는 에러가 발생했어요"});
    } else {
      // 개발자가 미처 생각하지 못한 에러
      res.status(500).json({ message: "알 수 없는 에러가 발생했어요"});
      // 개발자에게는 긴급 요청 보낸다.
    }
    res.status(500).json({ message: "알 수 없는 에러가 발생했어요" });
  }
});

app.listen(3000, () => {
  console.log(`Example app listening on port ${3000}`);
});