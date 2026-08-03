import { describe, expect, it } from "vitest";
import { toMemoId } from "../domain/entity/Memo";
import { createUpdateMemoContentInteractor } from "./createUpdateMemoContentInteractor";
import { createInMemoryMemoRepository } from "./testHelpers/createInMemoryMemoRepository";

describe("createUpdateMemoContentInteractor", () => {
  describe("正常系", () => {
    it("存在する id の content を更新できる", async () => {
      const repository = createInMemoryMemoRepository();
      const created = await repository.create({ content: "before" });
      const interactor = createUpdateMemoContentInteractor(repository);

      const result = await interactor.execute(created.id, { content: "after" });

      expect(result).toEqual({ ok: true, value: undefined });
      expect((await repository.get(created.id))?.content).toBe("after");
    });
  });

  describe("異常系", () => {
    it("存在しない id なら MEMO_NOT_FOUND を返す", async () => {
      const repository = createInMemoryMemoRepository();
      const interactor = createUpdateMemoContentInteractor(repository);

      const result = await interactor.execute(toMemoId("00000000-0000-4000-8000-000000000000"), {
        content: "after",
      });

      expect(result).toEqual({ ok: false, error: "MEMO_NOT_FOUND" });
    });
  });
});
