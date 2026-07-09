import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";
import { createAuthController } from "./inbound/controllers/auth.controller.js";
import { createMemoController } from "./inbound/controllers/memo.controller.js";
import { createUserController } from "./inbound/controllers/user.controller.js";
import { createAuthService } from "./application/services/auth.service.impl.js";
import { createUserService } from "./application/services/user.service.js";
import { createMemoService } from "./application/services/memo.service.js";
import { createUserRepo } from "./outbound/repos/user.repo.js";
import { createMemoRepo } from "./outbound/repos/memo.repo.js";
import { jwtUtil } from "./shared/utils/jwt.util.js";
import { bcryptUtil } from "./shared/utils/bcrypt.util.js";
import { BusinessException } from "./shared/exception.ts/business.exception.js";
import { TechnicalException } from "./shared/exception.ts/technical.exception.js"; 

const userRepo = createUserRepo();
const { findUserByEmail, createUser } = userRepo;
const { signIn: signInService, signUp: signUpService } = createAuthService(
  findUserByEmail,
  createUser,
  jwtUtil.signJwt,
  bcryptUtil,
);
const userService = createUserService(userRepo);
const memoRepo = createMemoRepo();
const memoService = createMemoService(memoRepo);
const authController = createAuthController(signInService, signUpService);
const userController = createUserController(userService);
const memoController = createMemoController(memoService);

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/auth", authController);
app.use("/api/users", userController);
app.use("/api/memos", memoController);

app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err) {
    if (err instanceof BusinessException) {
      // 고객에게는 정직하게 문제 상황을 알려드리자.
      // 개발자에게는 안보낸다.
      res.status(401).json({ message: err.message });
    } else if (err instanceof TechnicalException) {
      // 고객에게는 대충 알려드리고
      res.status(500).json({ message: "알 수 없는 에러가 발생했어요" });
      // 개발자에게는 긴급 요청 보낸다: 오픈소스: sentry => 사내 슬랙으로 에러가 띠릭
      console.error(err);
    } else {
      // 개발자가 미처 생각하지 못한 깜놀 에러
      res.status(500).json({ message: "알 수 없는 에러가 발생했어요" });
      // 개발자에게는 긴급 요청 보낸다.
      console.error(err);
    }
  }
});

app.listen(3000, () => {
  console.log(`Example app listening on port ${3000}`);
});