import type { IMemoRepository } from "../domain/repository/IMemoRepository";
import type { IGetMemo } from "../usecase/IGetMemo";

export const createGetMemoInteractor = (memoRepository: IMemoRepository): IGetMemo => ({
  execute: (id) => memoRepository.get(id),
});
