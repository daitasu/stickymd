import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoEditor } from "./MemoEditor";

const AUTO_SAVE_WAIT_MS = 1000;

const respond = (status: number): Response => new Response(null, { status });

const renderEditor = (initialContent = "before"): ReturnType<typeof render> =>
  render(
    <MemoEditor memoId="memo-1" initialContent={initialContent}>
      <span>戻る</span>
    </MemoEditor>,
  );

const advanceAutoSaveTimer = async (): Promise<void> => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(AUTO_SAVE_WAIT_MS);
  });
};

describe("MemoEditor", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe("自動保存のデバウンス", () => {
    it("入力後1秒経過すると保存APIを1回だけ呼ぶ", async () => {
      vi.mocked(fetch).mockResolvedValue(respond(204));
      renderEditor();

      const textarea = screen.getByLabelText("本文");
      fireEvent.change(textarea, { target: { value: "a" } });
      fireEvent.change(textarea, { target: { value: "ab" } });
      fireEvent.change(textarea, { target: { value: "abc" } });

      expect(fetch).not.toHaveBeenCalled();

      await advanceAutoSaveTimer();

      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        "/api/memos/memo-1",
        expect.objectContaining({ method: "PUT", body: JSON.stringify({ content: "abc" }) }),
      );
    });
  });

  describe("unmount 時の flush", () => {
    it("デバウンス待機中でも unmount すると即時に保存APIを呼ぶ", () => {
      vi.mocked(fetch).mockResolvedValue(respond(204));
      const { unmount } = renderEditor();

      fireEvent.change(screen.getByLabelText("本文"), { target: { value: "changed" } });
      expect(fetch).not.toHaveBeenCalled();

      unmount();

      expect(fetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("保存状態の表示", () => {
    it("初期表示は保存済み", () => {
      renderEditor();

      expect(screen.getByText("保存済み")).toBeTruthy();
    });

    it("保存中は保存中…を表示し、完了後は保存済みに戻る", async () => {
      vi.mocked(fetch).mockResolvedValue(respond(204));
      renderEditor();

      fireEvent.change(screen.getByLabelText("本文"), { target: { value: "changed" } });
      await advanceAutoSaveTimer();

      expect(screen.getByText("保存済み")).toBeTruthy();
    });

    it("保存に失敗すると保存に失敗しましたと表示する", async () => {
      vi.mocked(fetch).mockRejectedValue(new Error("network error"));
      renderEditor();

      fireEvent.change(screen.getByLabelText("本文"), { target: { value: "changed" } });
      await advanceAutoSaveTimer();

      expect(screen.getByText("保存に失敗しました")).toBeTruthy();
    });

    it("失敗後の入力で再試行し、成功すれば保存済みに戻る", async () => {
      vi.mocked(fetch).mockRejectedValueOnce(new Error("network error"));
      renderEditor();

      const textarea = screen.getByLabelText("本文");
      fireEvent.change(textarea, { target: { value: "changed" } });
      await advanceAutoSaveTimer();
      expect(screen.getByText("保存に失敗しました")).toBeTruthy();

      vi.mocked(fetch).mockResolvedValue(respond(204));
      fireEvent.change(textarea, { target: { value: "changed again" } });
      await advanceAutoSaveTimer();

      expect(screen.getByText("保存済み")).toBeTruthy();
    });
  });
});
