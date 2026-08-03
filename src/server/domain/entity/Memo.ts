declare const memoIdBrand: unique symbol;

/** UUID v4 文字列を表す branded type。 */
export type MemoId = string & { readonly [memoIdBrand]: never };

/**
 * string を MemoId に変換する。branded type はマーカー用の型で実体を持たないため、
 * 境界（controller / infrastructure）でのみ as によるキャストを許容する。
 */
export const toMemoId = (value: string): MemoId => value as MemoId;

export type Memo = {
  readonly id: MemoId;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};
