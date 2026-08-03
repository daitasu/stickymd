import { NextResponse } from "next/server";
import type { Memo as MemoDto } from "@/generated/api/memos";
import { toMemoId } from "@/server/domain/entity/Memo";
import { container } from "@/server/di";
import {
  internalErrorResponse,
  isJsonObject,
  memoNotFoundResponse,
  validationErrorResponse,
} from "../_lib/http";

type RouteContext = { params: Promise<{ memoId: string }> };

const parseUpdateContent = (body: unknown): string | undefined => {
  if (!isJsonObject(body)) return undefined;
  return typeof body.content === "string" ? body.content : undefined;
};

export async function GET(_request: Request, { params }: RouteContext): Promise<NextResponse> {
  const { memoId } = await params;

  try {
    const memo = await container.getMemo.execute(toMemoId(memoId));
    if (!memo) return memoNotFoundResponse();

    const memoDto: MemoDto = memo;
    return NextResponse.json(memoDto, { status: 200 });
  } catch {
    return internalErrorResponse();
  }
}

export async function PUT(request: Request, { params }: RouteContext): Promise<NextResponse> {
  const { memoId } = await params;

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return validationErrorResponse("リクエストボディが JSON として解釈できません");
  }

  const content = parseUpdateContent(rawBody);
  if (content === undefined) {
    return validationErrorResponse("content は string である必要があります");
  }

  try {
    const result = await container.updateMemoContent.execute(toMemoId(memoId), { content });
    if (!result.ok) return memoNotFoundResponse();

    return new NextResponse(null, { status: 204 });
  } catch {
    return internalErrorResponse();
  }
}

export async function DELETE(_request: Request, { params }: RouteContext): Promise<NextResponse> {
  const { memoId } = await params;

  try {
    const result = await container.deleteMemo.execute(toMemoId(memoId));
    if (!result.ok) return memoNotFoundResponse();

    return new NextResponse(null, { status: 204 });
  } catch {
    return internalErrorResponse();
  }
}
