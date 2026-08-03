import type { IMemoRepository } from "../domain/repository/IMemoRepository";
import type { ICreateMemo } from "../usecase/ICreateMemo";

const MEMO_LIMIT = 6;

export const createCreateMemoInteractor = (memoRepository: IMemoRepository): ICreateMemo => ({
  execute: async (fields) => {
    const count = await memoRepository.count();
    if (count >= MEMO_LIMIT) {
      return { ok: false, error: "MEMO_LIMIT_REACHED" };
    }

    const memo = await memoRepository.create(fields);
    return { ok: true, value: memo };
  },
});
