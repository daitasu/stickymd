"use client";

import { debounce } from "lodash-es";
import type { ChangeEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { memosUpdate } from "@/generated/api/memos";
import * as styles from "./MemoEditor.css";

const AUTO_SAVE_WAIT_MS = 1000;

type Mode = "edit" | "preview";
type SaveStatus = "saved" | "saving" | "error";

const SAVE_STATUS_LABEL: Record<SaveStatus, string> = {
  saved: "保存済み",
  saving: "保存中…",
  error: "保存に失敗しました",
};

type MemoEditorProps = {
  memoId: string;
  initialContent: string;
  /** ヘッダー左側の「一覧に戻る」リンク（Composition パターンで Server Component を注入する） */
  children: ReactNode;
};

export const MemoEditor = ({ memoId, initialContent, children }: MemoEditorProps): ReactNode => {
  const [content, setContent] = useState(initialContent);
  const [mode, setMode] = useState<Mode>("edit");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");

  const save = async (value: string): Promise<void> => {
    setSaveStatus("saving");
    try {
      const res = await memosUpdate(memoId, { content: value });
      setSaveStatus(res.status === 204 ? "saved" : "error");
    } catch {
      setSaveStatus("error");
    }
  };

  // 1秒デバウンスで自動保存する。生成した debounce インスタンスはコンポーネントの
  // ライフタイムを通して1つだけ保持し、unmount/beforeunload で flush() する。
  const debouncedSaveRef = useRef(debounce(save, AUTO_SAVE_WAIT_MS));

  useEffect(() => {
    const debouncedSave = debouncedSaveRef.current;
    const flushPendingSave = (): void => {
      debouncedSave.flush();
    };

    window.addEventListener("beforeunload", flushPendingSave);
    return () => {
      window.removeEventListener("beforeunload", flushPendingSave);
      flushPendingSave();
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>): void => {
    const value = event.target.value;
    setContent(value);
    debouncedSaveRef.current(value);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        {children}
        <div className={styles.modeToggle} role="group" aria-label="表示モード">
          <button
            type="button"
            className={mode === "edit" ? styles.modeButtonActive : styles.modeButton}
            aria-pressed={mode === "edit"}
            onClick={() => setMode("edit")}
          >
            edit
          </button>
          <button
            type="button"
            className={mode === "preview" ? styles.modeButtonActive : styles.modeButton}
            aria-pressed={mode === "preview"}
            onClick={() => setMode("preview")}
          >
            preview
          </button>
        </div>
      </header>
      <p className={styles.statusBar}>{SAVE_STATUS_LABEL[saveStatus]}</p>
      {mode === "edit" ? (
        <textarea
          className={styles.textarea}
          value={content}
          onChange={handleChange}
          aria-label="本文"
        />
      ) : (
        <div className={styles.preview}>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      )}
    </div>
  );
};
