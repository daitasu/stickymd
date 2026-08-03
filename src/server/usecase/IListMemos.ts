import type { Memo } from "../domain/entity/Memo";

export interface IListMemos {
  execute(): Promise<readonly Memo[]>;
}
