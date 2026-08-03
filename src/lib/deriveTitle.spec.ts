import { describe, expect, it } from "vitest";
import { deriveTitle } from "./deriveTitle";

describe("deriveTitle", () => {
  describe("正常系", () => {
    it("先頭の非空行をタイトルにする", () => {
      expect(deriveTitle("こんにちは\n本文")).toBe("こんにちは");
    });

    it("見出し記号と直後の空白を除去する", () => {
      expect(deriveTitle("## 見出し\n本文")).toBe("見出し");
    });

    it("見出し記号の後に空白がなくても除去する", () => {
      expect(deriveTitle("###見出し")).toBe("見出し");
    });

    it("先頭の空行・空白のみの行を読み飛ばす", () => {
      expect(deriveTitle("\n  \n本文の最初の行\n続き")).toBe("本文の最初の行");
    });
  });

  describe("異常系", () => {
    it("content が空文字なら無題を返す", () => {
      expect(deriveTitle("")).toBe("無題");
    });

    it("全行が空白のみなら無題を返す", () => {
      expect(deriveTitle("  \n\t\n   ")).toBe("無題");
    });
  });
});
