import { jest, describe, test, expect } from "@jest/globals";
import { createAuthService } from "./auth.service.js";
import type { UserRepo } from "./contracts/user-repo.contract.js";
import type { JwtContract } from "./contracts/jwt.contract.js";
import type { BcryptContract } from "./contracts/bcrypt.contract.js";
import bcrypt from "bcrypt";

describe("인증 서비스 테스트", () => {
  test("이메일과 비밀번호가 일치하면 JWT 토큰을 반환한다", async () => {
    const realHashedPassword = await bcrypt.hash("1234", 10);
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: realHashedPassword,
      username: "nick",
    };
    const fakeToken = "asd";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue(fakeToken);
    const fakeBcryptUtil: BcryptContract = {
      compare: jest.fn<BcryptContract["compare"]>().mockResolvedValue(true),
      hash: jest
        .fn<BcryptContract["hash"]>()
        .mockResolvedValue("hashedPassword"),
    };

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );
    const token = await signInService({
      email: "asd@asd.com",
      password: "1234",
    });

    expect(token).toBe(fakeToken);
  });

  test("이메일과 비밀번호가 일치하면 signJwt과 findUserByEmail이 정확한 인자로 각각 한 번씩 호출된다", async () => {
    const realHashedPassword = await bcrypt.hash("1234", 10);
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: realHashedPassword,
      username: "nick",
    };
    const fakeToken = "asd";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue(fakeToken);
    const fakeBcryptUtil: BcryptContract = {
      compare: jest.fn<BcryptContract["compare"]>().mockResolvedValue(true),
      hash: jest
        .fn<BcryptContract["hash"]>()
        .mockResolvedValue("hashedPassword"),
    };

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );
    await signInService({
      email: "asd@asd.com",
      password: "1234",
    });

    expect(fakeFindUserByEmail).toHaveBeenCalledTimes(1);
    expect(fakeFindUserByEmail).toHaveBeenCalledWith("asd@asd.com");
    expect(fakeSignJwt).toHaveBeenCalledTimes(1);
    expect(fakeSignJwt).toHaveBeenCalledWith({ userId: fakeUser.id }, 3600);
  });

  test("존재하지 않는 이메일이면 에러를 던지고 signJwt은 호출되지 않는다", async () => {
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.compare = jest.fn();
    fakeBcryptUtil.hash = jest.fn();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );

    await expect(
      signInService({ email: "none@asd.com", password: "1234" }),
    ).rejects.toThrow("이메일 또는 비밀번호가 일치하지 않습니다");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("비밀번호가 일치하지 않으면 에러를 던지고 signJwt은 호출되지 않는다", async () => {
    const realHashedPassword = await bcrypt.hash("correct1234", 10);
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: realHashedPassword,
      username: "nick",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.compare = jest.fn().mockResolvedValue(false);
    fakeBcryptUtil.hash = jest.fn();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );

    await expect(
      signInService({ email: "asd@asd.com", password: "wrong" }),
    ).rejects.toThrow("이메일 또는 비밀번호가 일치하지 않습니다");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("빈 비밀번호로 로그인 시도하면 에러를 던진다", async () => {
    const realHashedPassword = await bcrypt.hash("something", 10);
    const fakeUser = {
      id: 2,
      email: "empty@asd.com",
      password: realHashedPassword,
      username: "nick2",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.compare = jest.fn().mockResolvedValue(false);
    fakeBcryptUtil.hash = jest.fn();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );

    await expect(
      signInService({ email: "empty@asd.com", password: "" }),
    ).rejects.toThrow("이메일 또는 비밀번호가 일치하지 않습니다");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("findUserByEmail이 실패(reject)하면 그 에러가 그대로 전파된다", async () => {
    const dbError = new Error("DB 연결 실패");
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockRejectedValue(dbError);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.compare = jest.fn();
    fakeBcryptUtil.hash = jest.fn();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );

    await expect(
      signInService({ email: "asd@asd.com", password: "1234" }),
    ).rejects.toThrow("DB 연결 실패");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("signJwt이 에러를 던지면 그 에러가 그대로 전파된다", async () => {
    const realHashedPassword = await bcrypt.hash("1234", 10);
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: realHashedPassword,
      username: "nick",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockImplementation(() => {
        throw new Error("토큰 생성 실패");
      });
    const fakeBcryptUtil: BcryptContract = {
      compare: jest.fn<BcryptContract["compare"]>().mockResolvedValue(true),
      hash: jest
        .fn<BcryptContract["hash"]>()
        .mockResolvedValue("hashedPassword"),
    };

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );

    await expect(
      signInService({ email: "asd@asd.com", password: "1234" }),
    ).rejects.toThrow("토큰 생성 실패");
  });
});

describe("회원가입 서비스 테스트", () => {
  test("새로운 사용자가 성공적으로 생성되고 JWT 토큰을 반환한다", async () => {
    const fakeUser = {
      id: 2,
      email: "new@asd.com",
      password: "hashedPassword",
      username: "newuser",
    };
    const fakeToken = "new-token";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue(fakeToken);
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );
    const token = await signUpService({
      email: "new@asd.com",
      password: "5678",
      username: "newuser",
    });

    expect(token).toBe(fakeToken);
  });

  test("회원가입 시 findUserByEmail과 createUser, signJwt이 정확한 인자로 각각 한 번씩 호출된다", async () => {
    const fakeUser = {
      id: 2,
      email: "new@asd.com",
      password: "hashedPassword",
      username: "newuser",
    };
    const fakeToken = "new-token";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue(fakeToken);
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );
    await signUpService({
      email: "new@asd.com",
      password: "5678",
      username: "newuser",
    });

    expect(fakeFindUserByEmail).toHaveBeenCalledTimes(1);
    expect(fakeFindUserByEmail).toHaveBeenCalledWith("new@asd.com");
    expect(fakeCreateUser).toHaveBeenCalledTimes(1);
    // bcrypt로 해시된 비밀번호는 매번 다르므로 email, username, hashedPassword의 존재만 확인
    const createUserCall = fakeCreateUser.mock.calls[0][0];
    expect(createUserCall.email).toBe("new@asd.com");
    expect(createUserCall.username).toBe("newuser");
    expect(typeof createUserCall.hashedPassword).toBe("string");
    expect(createUserCall.hashedPassword.length).toBeGreaterThan(0);
    expect(fakeSignJwt).toHaveBeenCalledTimes(1);
    expect(fakeSignJwt).toHaveBeenCalledWith({ userId: fakeUser.id }, 3600);
  });

  test("이메일이 이미 등록되어 있으면 에러를 던지고 createUser는 호출되지 않는다", async () => {
    const existingUser = {
      id: 1,
      email: "existing@asd.com",
      password: "1234",
      username: "existing",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(existingUser);
    const fakeCreateUser = jest.fn<UserRepo["createUser"]>();
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn();
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );

    await expect(
      signUpService({
        email: "existing@asd.com",
        password: "5678",
        username: "newuser",
      }),
    ).rejects.toThrow("이미 등록된 이메일입니다");
    expect(fakeCreateUser).not.toHaveBeenCalled();
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("createUser를 제공하지 않으면 에러를 던진다", async () => {
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn();
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
    );

    await expect(
      signUpService({
        email: "new@asd.com",
        password: "5678",
        username: "newuser",
      }),
    ).rejects.toThrow("회원가입 서비스를 사용할 수 없습니다");
  });

  test("findUserByEmail이 실패(reject)하면 그 에러가 그대로 전파된다", async () => {
    const dbError = new Error("DB 연결 실패");
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockRejectedValue(dbError);
    const fakeCreateUser = jest.fn<UserRepo["createUser"]>();
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn();
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );

    await expect(
      signUpService({
        email: "new@asd.com",
        password: "5678",
        username: "newuser",
      }),
    ).rejects.toThrow("DB 연결 실패");
    expect(fakeCreateUser).not.toHaveBeenCalled();
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("createUser가 실패(reject)하면 그 에러가 그대로 전파된다", async () => {
    const dbError = new Error("사용자 생성 실패");
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockRejectedValue(dbError);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );

    await expect(
      signUpService({
        email: "new@asd.com",
        password: "5678",
        username: "newuser",
      }),
    ).rejects.toThrow("사용자 생성 실패");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("signJwt이 에러를 던지면 그 에러가 그대로 전파된다", async () => {
    const fakeUser = {
      id: 2,
      email: "new@asd.com",
      password: "hashedPassword",
      username: "newuser",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockImplementation(() => {
        throw new Error("토큰 생성 실패");
      });
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );

    await expect(
      signUpService({
        email: "new@asd.com",
        password: "5678",
        username: "newuser",
      }),
    ).rejects.toThrow("토큰 생성 실패");
  });

  test("createUser를 null로 명시적으로 전달하면 에러를 던진다", async () => {
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeSignJwt = jest.fn<JwtContract["signJwt"]>();
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn();
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      null as any,
    );

    await expect(
      signUpService({
        email: "new@asd.com",
        password: "5678",
        username: "newuser",
      }),
    ).rejects.toThrow("회원가입 서비스를 사용할 수 없습니다");
  });

  test("findUserByEmail이 undefined를 반환해도 새 사용자 생성을 진행한다", async () => {
    const fakeUser = {
      id: 3,
      email: "undef@asd.com",
      password: "hashedPassword",
      username: "undefuser",
    };
    const fakeToken = "undef-token";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(undefined);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue(fakeToken);
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );
    const token = await signUpService({
      email: "undef@asd.com",
      password: "5678",
      username: "undefuser",
    });

    expect(token).toBe(fakeToken);
    expect(fakeCreateUser).toHaveBeenCalledTimes(1);
  });

  test("빈 문자열 이메일로 가입 시도하면 findUserByEmail과 createUser가 호출된다", async () => {
    const fakeUser = {
      id: 5,
      email: "",
      password: "hashedPassword",
      username: "emptyuser",
    };
    const fakeToken = "empty-email-token";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue(fakeToken);
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );
    const token = await signUpService({
      email: "",
      password: "5678",
      username: "emptyuser",
    });

    expect(token).toBe(fakeToken);
    expect(fakeFindUserByEmail).toHaveBeenCalledWith("");
    const createUserCall = fakeCreateUser.mock.calls[0][0];
    expect(createUserCall.email).toBe("");
    expect(createUserCall.username).toBe("emptyuser");
    expect(typeof createUserCall.hashedPassword).toBe("string");
  });

  test("createUser가 undefined id를 가진 user 객체를 반환하면 signJwt에 undefined가 전달된다", async () => {
    const invalidUser = {
      id: undefined,
      email: "invalid@asd.com",
      password: "hashedPassword",
      username: "invaliduser",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(null);
    const fakeCreateUser = jest
      .fn<UserRepo["createUser"]>()
      .mockResolvedValue(invalidUser as any);
    const fakeSignJwt = jest
      .fn<JwtContract["signJwt"]>()
      .mockReturnValue("token");
    const fakeBcryptUtil =
      jest.fn<BcryptContract>() as unknown as BcryptContract;
    fakeBcryptUtil.hash = jest.fn().mockResolvedValue("hashedPassword");
    fakeBcryptUtil.compare = jest.fn();

    const { signUpService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
      fakeBcryptUtil,
      fakeCreateUser,
    );

    await signUpService({
      email: "invalid@asd.com",
      password: "5678",
      username: "invaliduser",
    });

    expect(fakeSignJwt).toHaveBeenCalledWith({ userId: undefined }, 3600);
  });
});
