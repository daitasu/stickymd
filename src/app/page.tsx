import type { ReactNode } from "react";
import { AddMemoCard } from "@/components/AddMemoCard";
import { MemoCard } from "@/components/MemoCard";
import { listMemos } from "./_lib/memos";
import * as styles from "./page.css";

// メモは fs 上の状態を反映する必要があり、Data Cache/Full Route Cache による
// ビルド時固定を避けるため常に動的レンダリングにする（nextjs-expert: Route Segment Config）。
export const dynamic = "force-dynamic";

// spec.md: メモの上限は6件。上限判定自体は interactor が持つ。ここでは
// ＋カードの出し分けという表示上の都合でのみ用いる。
const MEMO_LIMIT = 6;

export default async function HomePage(): Promise<ReactNode> {
  const memos = await listMemos();

  return (
    <main className={styles.main}>
      <div className={styles.grid}>
        {memos.map((memo) => (
          <MemoCard key={memo.id} id={memo.id} content={memo.content} />
        ))}
        {memos.length < MEMO_LIMIT && <AddMemoCard />}
      </div>
    </main>
  );
}
