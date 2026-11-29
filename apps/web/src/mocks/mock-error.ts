import type { ApiError } from "@haalchaal/contracts";

type ErrorCode = ApiError["error"]["code"];

const STATUS: Record<ErrorCode, number> = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL: 500,
  NOT_IMPLEMENTED: 501,
};

/** Throw inside a mock resolver to answer with the same error shape the API uses. */
export class MockError extends Error {
  readonly code: ErrorCode;
  readonly status: number;

  constructor(code: ErrorCode, subject: string) {
    super(code === "NOT_FOUND" ? `${subject} was not found` : subject);
    this.code = code;
    this.status = STATUS[code];
  }

  toBody(): ApiError {
    return { error: { code: this.code, message: this.message } };
  }
}
