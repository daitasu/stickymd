import { NextResponse } from "next/server";
import type { Memo as MemoDto } from "@/generated/api/memos";
import { container } from "@/server/di";
import {
  internalErrorResponse,
  isJsonObject,
  memoLimitReachedResponse,
  validationErrorResponse,
} from "./_lib/http";

// content 省略時は空文字（spec.md）。空ボディ（JSON 解析不可）も省略として扱う。
const parseCreateContent = (body: unknown): string | undefined => {
  if (!isJsonObject(body)) return undefined;
  const { content } = body;
  if (content === undefined) return "";
  return typeof content === "string" ? content : undefined;
};

export async function GET(): Promise<NextResponse> {
  try {
    const memos: readonly MemoDto[] = await container.listMemos.execute();
    return NextResponse.json(memos, { status: 200 });
  } catch {
    return internalErrorResponse();
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  let rawBody: unknown = {};
  try {
    rawBody = await request.json();
  } catch {
    // 空ボディは content 省略として扱う。
  }

  const content = parseCreateContent(rawBody);
  if (content === undefined) {
    return validationErrorResponse("content は string である必要があります");
  }

  try {
    const result = await container.createMemo.execute({ content });
    if (!result.ok) {
      return memoLimitReachedResponse();
    }

    const memo: MemoDto = result.value;
    return NextResponse.json(memo, { status: 201 });
  } catch {
    return internalErrorResponse();
  }
}
