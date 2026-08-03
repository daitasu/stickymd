import type { MemoId } from "../domain/entity/Memo";
import type { Result } from "./Result";

export interface IUpdateMemoContent {
  execute(id: MemoId, fields: { content: string }): Promise<Result<void, "MEMO_NOT_FOUND">>;
}
