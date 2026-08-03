import type { Memo, MemoId } from "../domain/entity/Memo";

export interface IGetMemo {
  execute(id: MemoId): Promise<Memo | null>;
}
