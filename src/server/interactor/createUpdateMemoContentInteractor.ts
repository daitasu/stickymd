import type { IMemoRepository } from "../domain/repository/IMemoRepository";
import type { IUpdateMemoContent } from "../usecase/IUpdateMemoContent";

export const createUpdateMemoContentInteractor = (
  memoRepository: IMemoRepository,
): IUpdateMemoContent => ({
  execute: async (id, fields) => {
    const patched = await memoRepository.patch(id, fields);
    if (!patched) {
      return { ok: false, error: "MEMO_NOT_FOUND" };
    }

    return { ok: true, value: undefined };
  },
});
