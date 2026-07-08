import jwt from "jsonwebtoken";

export interface JwtUtil {
  signJwt: (data: string | Buffer | object, expiresIn: number) => string;
}

const secret = process.env.JWT_SECRET as string;

export const createJwtUtil = (): JwtUtil => {
  const signJwt = (data: string | Buffer | object, expiresIn: number) => {
    return jwt.sign(data, secret, { expiresIn });
  };

  return { signJwt };
};

export const signJwt = (data: string | Buffer | object, expiresIn: number) => {
  return jwt.sign(data, secret, { expiresIn });
};
