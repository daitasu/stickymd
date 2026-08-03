"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { memosCreate } from "@/generated/api/memos";
import * as styles from "./AddMemoCard.css";

export const AddMemoCard = (): ReactNode => {
  const router = useRouter();

  const handleClick = async (): Promise<void> => {
    try {
      const res = await memosCreate({});
      if (res.status === 201) {
        router.push(`/memos/${res.data.id}`);
      }
    } catch {
      // 作成に失敗した場合は一覧に留まる。ユーザーは＋を再度クリックして再試行できる。
    }
  };

  return (
    <button type="button" className={styles.card} onClick={handleClick} aria-label="新規メモを作成">
      ＋
    </button>
  );
};
