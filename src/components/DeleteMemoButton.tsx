"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";
import { memosRemove } from "@/generated/api/memos";
import * as styles from "./DeleteMemoButton.css";

type DeleteMemoButtonProps = {
  memoId: string;
};

// カード内の2段階クリックで削除を確認する（OS ネイティブの confirm は使わない。spec.md）。
export const DeleteMemoButton = ({ memoId }: DeleteMemoButtonProps): ReactNode => {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);

  const handleClick = async (): Promise<void> => {
    if (!confirming) {
      setConfirming(true);
      return;
    }

    try {
      await memosRemove(memoId);
      router.refresh();
    } catch {
      // 失敗時は確認状態を解除し、ユーザーが再試行できるようにする。
      setConfirming(false);
    }
  };

  return (
    <button
      type="button"
      className={confirming ? styles.confirmButton : styles.button}
      onClick={handleClick}
    >
      {confirming ? "本当に削除しますか？" : "削除"}
    </button>
  );
};
