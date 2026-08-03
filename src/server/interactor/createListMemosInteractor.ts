import type { IMemoRepository } from "../domain/repository/IMemoRepository";
import type { IListMemos } from "../usecase/IListMemos";

export const createListMemosInteractor = (memoRepository: IMemoRepository): IListMemos => ({
  execute: () => memoRepository.list(),
});
