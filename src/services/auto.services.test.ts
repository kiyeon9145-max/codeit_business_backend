import { jest, describe, test, expect } from "@jest/globals";
import { createAuthService } from "./auth.service.js";
import type { UserRepo } from "./contracts/user-repo.contract.js";
import type { JwtUtil } from "../utils/jwt.util.js";

describe("인증 서비스 테스트", () => {
  test("이메일과 비밀번호가 일치하면 JWT 토큰을 반환한다", async () => {
    // 가짜 데이터 준비
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: "1234",
      username: "nick",
    };
    const fakeToken = "asd"

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtUtil["signJwt"]>()
      .mockReturnValue(fakeToken);

      // 가짜 데이터를 주입해서 가상의 프로세스 검증
    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
    );
    const token = await signInService({
      email: "asd@asd.com",
      password: "1234",
    });

    // 검증 결과가 예상과 같은지 확인
    expect(token).toBe(fakeToken);
  });

  test("이메일과 비밀번호가 일치하면 signJwt과 findUserByEmail이 정확한 인자로 각각 한 번씩 호출된다", async () => {
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: "1234",
      username: "nick",
    };
    const fakeToken = "asd";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtUtil["signJwt"]>()
      .mockReturnValue(fakeToken);

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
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
    const fakeSignJwt = jest.fn<JwtUtil["signJwt"]>();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
    );

    await expect(
      signInService({ email: "none@asd.com", password: "1234" }),
    ).rejects.toThrow("이메일 또는 비밀번호가 일치하지 않습니다");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("비밀번호가 일치하지 않으면 에러를 던지고 signJwt은 호출되지 않는다", async () => {
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: "1234",
      username: "nick",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest.fn<JwtUtil["signJwt"]>();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
    );

    await expect(
      signInService({ email: "asd@asd.com", password: "wrong" }),
    ).rejects.toThrow("이메일 또는 비밀번호가 일치하지 않습니다");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("저장된 비밀번호와 입력 비밀번호가 둘 다 빈 문자열이면 로그인이 통과된다 (현재 구현의 주의점)", async () => {
    // 주의: 현재 구현은 빈 문자열끼리는 "" !== "" 가 false 이므로 정상 로그인으로 처리한다.
    // 실제 서비스에서 의도한 동작인지 확인이 필요한 케이스라 테스트로 명시해둔다.
    const fakeUser = {
      id: 2,
      email: "empty@asd.com",
      password: "",
      username: "nick2",
    };
    const fakeToken = "empty-token";

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest
      .fn<JwtUtil["signJwt"]>()
      .mockReturnValue(fakeToken);

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
    );

    const token = await signInService({
      email: "empty@asd.com",
      password: "",
    });

    expect(token).toBe(fakeToken);
  });

  test("findUserByEmail이 실패(reject)하면 그 에러가 그대로 전파된다", async () => {
    const dbError = new Error("DB 연결 실패");
    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockRejectedValue(dbError);
    const fakeSignJwt = jest.fn<JwtUtil["signJwt"]>();

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
    );

    await expect(
      signInService({ email: "asd@asd.com", password: "1234" }),
    ).rejects.toThrow("DB 연결 실패");
    expect(fakeSignJwt).not.toHaveBeenCalled();
  });

  test("signJwt이 에러를 던지면 그 에러가 그대로 전파된다", async () => {
    const fakeUser = {
      id: 1,
      email: "asd@asd.com",
      password: "1234",
      username: "nick",
    };

    const fakeFindUserByEmail = jest
      .fn<UserRepo["findUserByEmail"]>()
      .mockResolvedValue(fakeUser);
    const fakeSignJwt = jest.fn<JwtUtil["signJwt"]>().mockImplementation(() => {
      throw new Error("토큰 생성 실패");
    });

    const { signInService } = createAuthService(
      fakeFindUserByEmail,
      fakeSignJwt,
    );

    await expect(
      signInService({ email: "asd@asd.com", password: "1234" }),
    ).rejects.toThrow("토큰 생성 실패");
  });
});