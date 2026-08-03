import "@typespec/http";
import "@typespec/openapi3";

using Http;

@service(#{ title: "stickymd API" })
namespace StickyMd;

model Memo {
  /** UUID v4 */
  id: string;

  /** マークダウン原文 */
  content: string;

  /** ISO 8601 (UTC) */
  createdAt: string;

  /** ISO 8601 (UTC) */
  updatedAt: string;
}

model ErrorResponse {
  code: string;
  message: string;
}

model MemoLimitReachedError {
  @statusCode statusCode: 409;
  @body body: ErrorResponse;
}

model MemoNotFoundError {
  @statusCode statusCode: 404;
  @body body: ErrorResponse;
}

model ValidationError {
  @statusCode statusCode: 400;
  @body body: ErrorResponse;
}

model InternalError {
  @statusCode statusCode: 500;
  @body body: ErrorResponse;
}

model CreateMemoBody {
  /** 省略時は空文字 */
  content?: string;
}

model UpdateMemoBody {
  content: string;
}

@route("/api/memos")
@tag("Memos")
interface Memos {
  @get
  list(): Memo[] | InternalError;

  @post
  create(
    @body body: CreateMemoBody,
  ): {
    @statusCode statusCode: 201;
    @body memo: Memo;
  } | MemoLimitReachedError | ValidationError | InternalError;

  @get
  @route("/{memoId}")
  get(@path memoId: string): Memo | MemoNotFoundError | InternalError;

  @put
  @route("/{memoId}")
  update(
    @path memoId: string,
    @body body: UpdateMemoBody,
  ): {
    @statusCode statusCode: 204;
  } | MemoNotFoundError | ValidationError | InternalError;

  @delete
  @route("/{memoId}")
  remove(
    @path memoId: string,
  ): {
    @statusCode statusCode: 204;
  } | MemoNotFoundError | InternalError;
}
