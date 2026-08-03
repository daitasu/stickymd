import type { IMemoRepository } from "../domain/repository/IMemoRepository";
import type { IDeleteMemo } from "../usecase/IDeleteMemo";

export const createDeleteMemoInteractor = (memoRepository: IMemoRepository): IDeleteMemo => ({
  execute: async (id) => {
    const deleted = await memoRepository.delete(id);
    if (!deleted) {
      return { ok: false, error: "MEMO_NOT_FOUND" };
    }

    return { ok: true, value: undefined };
  },
});
