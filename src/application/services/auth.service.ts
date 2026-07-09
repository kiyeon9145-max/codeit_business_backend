import { IUserRepo } from "../contracts/user-repo.contract.js";
import { IJwtUtil } from "../../shared/contracts/jwt.contract.js"; 
import { IHashUtil } from "../contracts/bcrypt.contract.js";
import { BusinessException } from "../../shared/exception.ts/business.exception.js"; 

export const createAuthService = (
  findUserByEmail: IUserRepo["findUserByEmail"],
  createUser: IUserRepo["createUser"],
  signJwt: IJwtUtil["signJwt"],
  hashUtil: IHashUtil,
) => {
  const signIn = async (params: { email: string; password: string }) => {
    const { email, password } = params;

    const foundUser = await findUserByEmail(email);
    if (foundUser == null) {
      throw new BusinessException("이메일 또는 비밀번호가 일치하지 않습니다");
    }

    const isPasswordValid = await hashUtil.compare({
      password: password,
      hashedPassword: foundUser.password,
    });
    if (!isPasswordValid) {
      throw new BusinessException("이메일 또는 비밀번호가 일치하지 않습니다");
    }

    const token = signJwt({ data: { userId: foundUser.id }, expiresIn: 3600 });

    return token;
  };

  const signUp = async (params: {
    email: string;
    password: string;
    username: string;
  }) => {
    const { email, password, username } = params;

    // 트래픽이 적은 경우에만 방어가 가능합니다.
    const foundUser = await findUserByEmail(email);
    if (foundUser !== null) {
      throw new BusinessException("계정이 이미 존재합니다.");
    }

    const hashedPassword = await hashUtil.hash({
      password,
      saltRounds: 10,
    });
    const newUser = await createUser({
      email,
      password: hashedPassword,
      username,
    });
    const token = signJwt({ data: { userId: newUser.id }, expiresIn: 3600 });

    return token;
  };

  return { signIn, signUp };
};

export type AuthServiceType = ReturnType<typeof createAuthService>;