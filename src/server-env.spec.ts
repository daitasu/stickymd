import { describe, expect, it } from "vitest";

// vitest の server 用プロジェクト（environment: "node"）が動くことを確認するスモークテスト。
// src/server/（Clean Architecture 層）の実装は後続タスクの担当のため対象外。
describe("server 用 vitest 環境", () => {
  it("DOM ではなく Node ランタイムで実行される", () => {
    expect(typeof process).toBe("object");
    expect(typeof window).toBe("undefined");
  });
});
