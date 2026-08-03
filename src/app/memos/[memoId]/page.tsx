import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { MemoEditor } from "@/components/MemoEditor";
import { toMemoId } from "@/server/domain/entity/Memo";
import { getMemo } from "../../_lib/memos";
import * as styles from "./page.css";

// 一覧画面と同様、fs 上の状態を都度読む必要があるため動的レンダリングにする。
export const dynamic = "force-dynamic";

type MemoEditPageProps = {
  params: Promise<{ memoId: string }>;
};

export default async function MemoEditPage({ params }: MemoEditPageProps): Promise<ReactNode> {
  const { memoId } = await params;
  const memo = await getMemo(toMemoId(memoId));
  if (!memo) notFound();

  return (
    <MemoEditor memoId={memoId} initialContent={memo.content}>
      <Link href="/" className={styles.backLink}>
        ← 一覧に戻る
      </Link>
    </MemoEditor>
  );
}
