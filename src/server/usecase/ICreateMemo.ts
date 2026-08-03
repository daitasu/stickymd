import type { Memo } from "../domain/entity/Memo";
import type { Result } from "./Result";

export interface ICreateMemo {
  execute(fields: { content: string }): Promise<Result<Memo, "MEMO_LIMIT_REACHED">>;
}
