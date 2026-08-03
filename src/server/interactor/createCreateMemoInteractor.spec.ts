import { describe, expect, it } from "vitest";
import { createCreateMemoInteractor } from "./createCreateMemoInteractor";
import { createInMemoryMemoRepository } from "./testHelpers/createInMemoryMemoRepository";

describe("createCreateMemoInteractor", () => {
  describe("正常系", () => {
    it("上限未満なら作成できる", async () => {
      const repository = createInMemoryMemoRepository();
      const interactor = createCreateMemoInteractor(repository);

      const result = await interactor.execute({ content: "hello" });

      expect(result).toEqual({ ok: true, value: expect.objectContaining({ content: "hello" }) });
      expect(await repository.count()).toBe(1);
    });
  });

  describe("異常系", () => {
    it("6件に達しているとき MEMO_LIMIT_REACHED を返し作成しない", async () => {
      const repository = createInMemoryMemoRepository();
      for (let created = 0; created < 6; created += 1) {
        await repository.create({ content: `memo-${created}` });
      }
      const interactor = createCreateMemoInteractor(repository);

      const result = await interactor.execute({ content: "7th" });

      expect(result).toEqual({ ok: false, error: "MEMO_LIMIT_REACHED" });
      expect(await repository.count()).toBe(6);
    });
  });
});
