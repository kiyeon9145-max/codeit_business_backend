import { createAuthService } from "./application/services/auth.service.js";
import { createUserService } from "./application/services/user.service.js";
import { createMemoService } from "./application/services/memo.service.js";
import { createRecommendService } from "./application/services/recommend.service.js";
import { createAuthController } from "./inbound/controllers/auth.controller.js";
import { createMemoController } from "./inbound/controllers/memo.controller.js";
import { createUserController } from "./inbound/controllers/user.controller.js";
import { createRecommendController } from "./inbound/controllers/recommend.controller.js";
import { createAuthMiddleware } from "./inbound/middlewares/auth.middleware.js";
import { createUserRepo } from "./outbound/repos/user.repo.js";
import { createMemoRepo } from "./outbound/repos/memo.repo.js";
import { createRecommendRepo } from "./outbound/repos/recommend.repo.js";
import { memoSchema } from "./inbound/schemas/memo.schema.js";
import { recommendSchema } from "./inbound/schemas/recommend.schema.js";
import { bcryptUtil } from "./shared/utils/bcrypt.util.js";
import { signJwt, jwtUtil } from "./shared/utils/jwt.util.js";

export const bootstrap = () => {
  const userRepo = createUserRepo();
  const { findUserByEmail, createUser } = userRepo;
  const { signIn: signInService, signUp: signUpService } = createAuthService(
    findUserByEmail,
    createUser,
    signJwt,
    bcryptUtil,
  );

  const userService = createUserService(userRepo);

  const memoRepo = createMemoRepo();
  const memoService = createMemoService(memoRepo, userRepo);

  const recommendRepo = createRecommendRepo();
  const recommendService = createRecommendService(recommendRepo, userRepo);

  const authMiddleware = createAuthMiddleware(jwtUtil.verifyJwt);

  const authRouter = createAuthController(signInService, signUpService);
  const userRouter = createUserController(userService, authMiddleware);
  const memoRouter = createMemoController(
    memoService,
    memoSchema,
    authMiddleware,
  );
  const recommendRouter = createRecommendController(
    recommendService,
    recommendSchema,
    authMiddleware,
  );

  return { authRouter, userRouter, memoRouter, recommendRouter };
};
