import { NextResponse } from "next/server";
import type { ErrorResponse } from "@/generated/api/memos";

export const isJsonObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const errorResponse = (status: number, body: ErrorResponse): NextResponse =>
  NextResponse.json(body, { status });

export const internalErrorResponse = (): NextResponse =>
  errorResponse(500, { code: "INTERNAL_ERROR", message: "予期しないエラーが発生しました" });

export const validationErrorResponse = (message: string): NextResponse =>
  errorResponse(400, { code: "VALIDATION_ERROR", message });

export const memoLimitReachedResponse = (): NextResponse =>
  errorResponse(409, { code: "MEMO_LIMIT_REACHED", message: "メモの上限（6件）に達しています" });

export const memoNotFoundResponse = (): NextResponse =>
  errorResponse(404, { code: "MEMO_NOT_FOUND", message: "指定されたメモが見つかりません" });
