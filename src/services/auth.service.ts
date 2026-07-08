import { UserRepo } from "./contracts/user-repo.contract.js";
import { JwtUtil } from "../utils/jwt.util.js";

export interface AuthService {
  signInService: (params: { email: string; password: string }) => Promise<string>;
  signUpService: (params: { email: string; password: string; username: string }) => Promise<string>;
}

export const createAuthService = (
  findUserByEmail: UserRepo["findUserByEmail"],
  signJwt: JwtUtil["signJwt"],
  createUser?: UserRepo["createUser"],
): AuthService => {
  const signInService = async (params: { email: string; password: string }) => {
    const { email, password } = params;

    const foundUser = await findUserByEmail(email);
    if (
      foundUser == undefined ||
      foundUser == null ||
      foundUser.password !== password
    ) {
      throw new Error("이메일 또는 비밀번호가 일치하지 않습니다");
    }

    const token = signJwt({ userId: foundUser.id }, 3600);

    return token;
  };

  const signUpService = async (params: { email: string; password: string; username: string }) => {
    if (!createUser) {
      throw new Error("회원가입 서비스를 사용할 수 없습니다");
    }

    const { email, password, username } = params;

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      throw new Error("이미 등록된 이메일입니다");
    }

    const newUser = await createUser({ email, password, username });
    const token = signJwt({ userId: newUser.id }, 3600);

    return token;
  };

  return { signInService, signUpService };
};
