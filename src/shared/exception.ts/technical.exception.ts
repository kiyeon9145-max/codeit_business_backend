export enum TechnicalExceptionCode {
    JWT_VERIFY_FAILED = "JWT_VERIFY_FAILED",
    TOKEN_EXPIRED = "TOKEN_EXPIRED",
    UNAUTHORIZED = "UNAUTHORIZED",
  }
  
  export class TechnicalException extends Error {
    code: TechnicalExceptionCode;
  
    constructor(message: string, code: TechnicalExceptionCode) {
      super(message);
      this.code = code;
    }
  }