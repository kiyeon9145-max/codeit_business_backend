import jwt, { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";
import { IJwtUtil } from "../../application/contracts/jwt.contract.js";
import { TechnicalException, TechnicalExceptionCode } from "../exception.ts/technical.exception.js";


export const jwtUtil: IJwtUtil = {
  signJwt: (params) => {
    return jwt.sign(params.data, process.env.JWT_SECRET as string, {
      expiresIn: params.expiresIn,
    });
  },
  verifyJwt: (token) => {
    try {
      return jwt.verify(token, process.env.JWT_SECRET as string);
    } catch (err) {
      if (err instanceof JsonWebTokenError) {
        throw new TechnicalException(
          err.message,
          TechnicalExceptionCode.JWT_VERIFY_FAILED,
        );
      }
      if (err instanceof TokenExpiredError) {
        throw new TechnicalException(
          err.message,
          TechnicalExceptionCode.TOKEN_EXPIRED,
        );
      }

      throw err;
    }
  },
};

export const signJwt: IJwtUtil["signJwt"] = jwtUtil.signJwt;