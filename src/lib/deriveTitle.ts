const HEADING_PREFIX_PATTERN = /^#+\s*/;
const UNTITLED_LABEL = "無題";

/**
 * メモの content からタイトルを導出する（spec.md）。
 * 先頭の空でない行を採用し、見出し記号（#）とその後の空白を取り除く。
 * 全行が空文字なら「無題」を返す。
 */
export const deriveTitle = (content: string): string => {
  const firstNonEmptyLine = content
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line !== "");

  if (firstNonEmptyLine === undefined) return UNTITLED_LABEL;

  return firstNonEmptyLine.replace(HEADING_PREFIX_PATTERN, "");
};
