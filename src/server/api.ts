import "server-only";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { AppError, ValidationError } from "@/server/errors";

function errorResponse(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

/** Route wrapper: maps AppError / ZodError to the documented error shape. */
export async function handle(run: () => Promise<Response>): Promise<Response> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof AppError) return errorResponse(error.status, error.code, error.message);
    if (error instanceof ZodError) {
      return errorResponse(400, "validation_error", error.issues[0]?.message ?? "Invalid request");
    }
    console.error(error);
    return errorResponse(500, "internal_error", "Something went wrong");
  }
}

/** Parses the URL query string with a contracts.ts schema. */
export function parseQuery<T>(request: Request, schema: ZodType<T>): T {
  return schema.parse(Object.fromEntries(new URL(request.url).searchParams));
}

/** Parses a JSON body with a contracts.ts schema; invalid or missing JSON is a 400. */
export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const body: unknown = await request.json().catch(() => {
    throw new ValidationError("Request body must be valid JSON");
  });
  return schema.parse(body);
}
