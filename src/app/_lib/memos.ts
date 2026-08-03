import "server-only";
import { cache } from "react";
import type { Memo, MemoId } from "@/server/domain/entity/Memo";
import { container } from "@/server/di";

// 自プロセスの usecase を直接呼び出すデータ取得層。React.cache で
// リクエスト単位にメモ化する（designdoc.md「フロントエンド設計」）。
export const listMemos = cache((): Promise<readonly Memo[]> => container.listMemos.execute());

export const getMemo = cache((id: MemoId): Promise<Memo | null> => container.getMemo.execute(id));
