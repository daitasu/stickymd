import type { Memo, MemoId } from "../entity/Memo";

export interface IMemoRepository {
  /** 作成日時昇順で全件返す。 */
  list(): Promise<readonly Memo[]>;
  get(id: MemoId): Promise<Memo | null>;
  count(): Promise<number>;
  create(fields: { content: string }): Promise<Memo>;
  /** false = 対象なし。 */
  patch(id: MemoId, fields: { content: string }): Promise<boolean>;
  /** false = 対象なし。 */
  delete(id: MemoId): Promise<boolean>;
}
