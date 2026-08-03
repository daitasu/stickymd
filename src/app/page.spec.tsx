import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

// jsdom + Testing Library の構成が動くことを確認するスモークテスト。
// 一覧画面の実装は後続タスクで置き換わる。
describe("HomePage", () => {
  it("見出しを表示する", () => {
    render(<HomePage />);

    expect(screen.getByText("stickymd")).toBeTruthy();
  });
});
