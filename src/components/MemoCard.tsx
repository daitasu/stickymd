import Link from "next/link";
import type { ReactNode } from "react";
import { deriveTitle } from "@/lib/deriveTitle";
import { DeleteMemoButton } from "./DeleteMemoButton";
import * as styles from "./MemoCard.css";

// 本文冒頭の抜粋として表示する最大文字数（spec.md には具体値の指定はなく、一覧カードの
// 表示領域に収まる目安として決めた値）。
const EXCERPT_MAX_LENGTH = 80;

type MemoCardProps = {
  id: string;
  content: string;
};

export const MemoCard = ({ id, content }: MemoCardProps): ReactNode => {
  const title = deriveTitle(content);
  const excerpt = content.trim().replace(/\s+/g, " ").slice(0, EXCERPT_MAX_LENGTH);

  return (
    <div className={styles.card}>
      <Link href={`/memos/${id}`} className={styles.body}>
        <p className={styles.title}>{title}</p>
        <p className={styles.excerpt}>{excerpt}</p>
      </Link>
      <DeleteMemoButton memoId={id} />
    </div>
  );
};
