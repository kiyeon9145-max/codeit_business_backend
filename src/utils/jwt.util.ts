import jwt from "jsonwebtoken";

export interface JwtUtil {
  signJwt: (data: string | Buffer | object, expiresIn: number) => string;
}

export const createJwtUtil = (secret: string): JwtUtil => {
  const signJwt = (data: string | Buffer | object, expiresIn: number) => {
    return jwt.sign(data, secret, { expiresIn });
  };

  return { signJwt };
};
