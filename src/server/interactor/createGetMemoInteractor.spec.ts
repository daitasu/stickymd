import { describe, expect, it } from "vitest";
import { toMemoId } from "../domain/entity/Memo";
import { createGetMemoInteractor } from "./createGetMemoInteractor";
import { createInMemoryMemoRepository } from "./testHelpers/createInMemoryMemoRepository";

describe("createGetMemoInteractor", () => {
  describe("正常系", () => {
    it("存在する id なら Memo を返す", async () => {
      const repository = createInMemoryMemoRepository();
      const created = await repository.create({ content: "hello" });
      const interactor = createGetMemoInteractor(repository);

      expect(await interactor.execute(created.id)).toEqual(created);
    });
  });

  describe("異常系", () => {
    it("存在しない id なら null を返す", async () => {
      const repository = createInMemoryMemoRepository();
      const interactor = createGetMemoInteractor(repository);

      expect(await interactor.execute(toMemoId("00000000-0000-4000-8000-000000000000"))).toBeNull();
    });
  });
});
