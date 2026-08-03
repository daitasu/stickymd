import { randomUUID } from "node:crypto";
import { toMemoId } from "../../domain/entity/Memo";
import type { Memo } from "../../domain/entity/Memo";
import type { IMemoRepository } from "../../domain/repository/IMemoRepository";

/**
 * interactor の単体テスト用インメモリ実装。
 * フェイクデータストアの状態保持のため let を使用する（本番の repository は fs が状態を持つ）。
 */
export const createInMemoryMemoRepository = (
  initialMemos: readonly Memo[] = [],
): IMemoRepository => {
  let memos: readonly Memo[] = initialMemos;

  return {
    list: async () => memos,
    get: async (id) => memos.find((memo) => memo.id === id) ?? null,
    count: async () => memos.length,
    create: async (fields) => {
      const now = new Date().toISOString();
      const memo: Memo = {
        id: toMemoId(randomUUID()),
        content: fields.content,
        createdAt: now,
        updatedAt: now,
      };
      memos = [...memos, memo];
      return memo;
    },
    patch: async (id, fields) => {
      const exists = memos.some((memo) => memo.id === id);
      if (!exists) return false;

      const now = new Date().toISOString();
      memos = memos.map((memo) =>
        memo.id === id ? { ...memo, content: fields.content, updatedAt: now } : memo,
      );
      return true;
    },
    delete: async (id) => {
      const exists = memos.some((memo) => memo.id === id);
      if (!exists) return false;

      memos = memos.filter((memo) => memo.id !== id);
      return true;
    },
  };
};
