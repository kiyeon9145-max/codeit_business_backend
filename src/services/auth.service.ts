import { UserRepo } from "./contracts/user-repo.contract.js";
import { JwtContract } from "./contracts/jwt.contract.js";
import { BcryptContract } from "./contracts/bcrypt.contract.js";
import { BusinessException } from "../shared/business.exception.js";

export interface AuthService {
  signInService: (params: {
    email: string;
    password: string;
  }) => Promise<string>;
  signUpService: (params: {
    email: string;
    password: string;
    username: string;
  }) => Promise<string>;
}

export const createAuthService = (
  findUserByEmail: UserRepo["findUserByEmail"],
  signJwt: JwtContract["signJwt"],
  bcryptUtil: BcryptContract,
  createUser?: UserRepo["createUser"],
): AuthService => {
  const signInService = async (params: { email: string; password: string }) => {
    const { email, password } = params;

    const foundUser = await findUserByEmail(email);
    if (foundUser == undefined || foundUser == null) {
      throw new BusinessException("이메일 또는 비밀번호가 일치하지 않습니다");
    }

    // 입력한 비밀번호와 저장된 해시 비교
    const isPasswordValid = await bcryptUtil.compare(
      password,
      foundUser.password,
    );
    if (!isPasswordValid) {
      throw new BusinessException("이메일 또는 비밀번호가 일치하지 않습니다");
    }

    const token = signJwt({ userId: foundUser.id }, 3600);

    return token;
  };

  const signUpService = async (params: {
    email: string;
    password: string;
    username: string;
  }) => {
    if (!createUser) {
      throw new BusinessException("회원가입 서비스를 사용할 수 없습니다");
    }

    const { email, password, username } = params;

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      throw new BusinessException("이미 등록된 이메일입니다");
    }
    // 비밀번호 해시 처리
    const hashedPassword = await bcryptUtil.hash(password, 10);
    const newUser = await createUser({ email, hashedPassword, username });
    const token = signJwt({ userId: newUser.id }, 3600);

    return token;
  };

  return { signInService, signUpService };
};
