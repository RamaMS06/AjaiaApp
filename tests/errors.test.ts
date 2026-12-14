import { describe, expect, it } from "vitest";
import { errorResponseSchema } from "@/lib/contracts";
import {
  AppError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
  PayloadTooLargeError,
  UnauthorizedError,
  UnsupportedMediaTypeError,
  ValidationError,
} from "@/server/errors";

describe("AppError subclasses", () => {
  it.each([
    [new ValidationError(), 400, "validation_error"],
    [new UnauthorizedError(), 401, "unauthorized"],
    [new ForbiddenError(), 403, "forbidden"],
    [new NotFoundError(), 404, "not_found"],
    [new ConflictError(), 409, "conflict"],
    [new PayloadTooLargeError(), 413, "payload_too_large"],
    [new UnsupportedMediaTypeError(), 415, "unsupported_media_type"],
  ])("%o maps to status %i and code %s", (error, status, code) => {
    expect(error).toBeInstanceOf(AppError);
    expect(error.status).toBe(status);
    expect(error.code).toBe(code);
  });

  it("serializes to the documented error shape", () => {
    const { code, message } = new NotFoundError("Document not found");
    const body = { error: { code, message } };
    expect(errorResponseSchema.parse(body)).toEqual(body);
  });
});
