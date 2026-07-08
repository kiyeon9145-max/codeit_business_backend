export interface JwtContract {
  signJwt: (data: string | Buffer | object, expiresIn: number) => string;
}
