import type { MemoId } from "../domain/entity/Memo";
import type { Result } from "./Result";

export interface IDeleteMemo {
  execute(id: MemoId): Promise<Result<void, "MEMO_NOT_FOUND">>;
}
