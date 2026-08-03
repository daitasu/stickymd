import { describe, expect, it } from "vitest";
import { createListMemosInteractor } from "./createListMemosInteractor";
import { createInMemoryMemoRepository } from "./testHelpers/createInMemoryMemoRepository";

describe("createListMemosInteractor", () => {
  it("repository の一覧をそのまま返す", async () => {
    const repository = createInMemoryMemoRepository();
    await repository.create({ content: "first" });
    await repository.create({ content: "second" });
    const interactor = createListMemosInteractor(repository);

    const memos = await interactor.execute();

    expect(memos.map((memo) => memo.content)).toEqual(["first", "second"]);
  });

  it("メモが1件もなければ空配列を返す", async () => {
    const repository = createInMemoryMemoRepository();
    const interactor = createListMemosInteractor(repository);

    expect(await interactor.execute()).toEqual([]);
  });
});
