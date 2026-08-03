import "server-only";
import { createFsMemoRepository } from "./infrastructure/repository/FsMemoRepository";
import { createCreateMemoInteractor } from "./interactor/createCreateMemoInteractor";
import { createDeleteMemoInteractor } from "./interactor/createDeleteMemoInteractor";
import { createGetMemoInteractor } from "./interactor/createGetMemoInteractor";
import { createListMemosInteractor } from "./interactor/createListMemosInteractor";
import { createUpdateMemoContentInteractor } from "./interactor/createUpdateMemoContentInteractor";

const memoRepository = createFsMemoRepository();

export const container = {
  listMemos: createListMemosInteractor(memoRepository),
  getMemo: createGetMemoInteractor(memoRepository),
  createMemo: createCreateMemoInteractor(memoRepository),
  updateMemoContent: createUpdateMemoContentInteractor(memoRepository),
  deleteMemo: createDeleteMemoInteractor(memoRepository),
};
