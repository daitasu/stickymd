import { describe, expect, it } from "vitest";
import { toMemoId } from "../domain/entity/Memo";
import { createDeleteMemoInteractor } from "./createDeleteMemoInteractor";
import { createInMemoryMemoRepository } from "./testHelpers/createInMemoryMemoRepository";

describe("createDeleteMemoInteractor", () => {
  describe("正常系", () => {
    it("存在する id を削除できる", async () => {
      const repository = createInMemoryMemoRepository();
      const created = await repository.create({ content: "target" });
      const interactor = createDeleteMemoInteractor(repository);

      const result = await interactor.execute(created.id);

      expect(result).toEqual({ ok: true, value: undefined });
      expect(await repository.get(created.id)).toBeNull();
    });
  });

  describe("異常系", () => {
    it("存在しない id なら MEMO_NOT_FOUND を返す", async () => {
      const repository = createInMemoryMemoRepository();
      const interactor = createDeleteMemoInteractor(repository);

      const result = await interactor.execute(toMemoId("00000000-0000-4000-8000-000000000000"));

      expect(result).toEqual({ ok: false, error: "MEMO_NOT_FOUND" });
    });
  });
});
