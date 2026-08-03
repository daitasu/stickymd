import { randomUUID } from "node:crypto";
import * as fs from "node:fs/promises";
import { homedir } from "node:os";
import * as path from "node:path";
import { toMemoId } from "../../domain/entity/Memo";
import type { Memo } from "../../domain/entity/Memo";
import type { IMemoRepository } from "../../domain/repository/IMemoRepository";

type IndexEntry = { id: string; createdAt: string; updatedAt: string };
type IndexFile = { version: 1; memos: readonly IndexEntry[] };

const resolveDataDir = (): string => {
  const envDataDir = process.env.STICKYMD_DATA_DIR;
  if (envDataDir) return envDataDir;
  return path.join(homedir(), "Library", "Application Support", "stickymd");
};

const isEnoentError = (error: unknown): error is NodeJS.ErrnoException =>
  // Node の fs エラーは Error に code を持つが型定義上は現れないため、境界でのみキャストする。
  error instanceof Error && (error as NodeJS.ErrnoException).code === "ENOENT";

const indexFilePath = (dataDir: string): string => path.join(dataDir, "index.json");
const memoFilePath = (dataDir: string, id: string): string =>
  path.join(dataDir, "memos", `${id}.md`);

const writeFileAtomic = async (filePath: string, data: string): Promise<void> => {
  const tmpPath = `${filePath}.tmp`;
  await fs.writeFile(tmpPath, data, "utf-8");
  await fs.rename(tmpPath, filePath);
};

const ensureDataDir = async (dataDir: string): Promise<void> => {
  await fs.mkdir(path.join(dataDir, "memos"), { recursive: true });
  const emptyIndex: IndexFile = { version: 1, memos: [] };
  try {
    await fs.access(indexFilePath(dataDir));
  } catch (error) {
    if (!isEnoentError(error)) throw error;
    await writeFileAtomic(indexFilePath(dataDir), JSON.stringify(emptyIndex, null, 2));
  }
};

const readIndex = async (dataDir: string): Promise<IndexFile> => {
  const raw = await fs.readFile(indexFilePath(dataDir), "utf-8");
  // index.json は本 repository のみが書き込む自前フォーマットのため、JSON.parse の unknown をここで確定させる。
  return JSON.parse(raw) as IndexFile;
};

const writeIndex = (dataDir: string, index: IndexFile): Promise<void> =>
  writeFileAtomic(indexFilePath(dataDir), JSON.stringify(index, null, 2));

const readMemoContent = async (dataDir: string, id: string): Promise<string> => {
  try {
    return await fs.readFile(memoFilePath(dataDir, id), "utf-8");
  } catch (error) {
    if (isEnoentError(error)) return "";
    throw error;
  }
};

const deleteMemoFile = async (dataDir: string, id: string): Promise<void> => {
  try {
    await fs.unlink(memoFilePath(dataDir, id));
  } catch (error) {
    if (!isEnoentError(error)) throw error;
  }
};

const toMemo = async (dataDir: string, entry: IndexEntry): Promise<Memo> => ({
  id: toMemoId(entry.id),
  content: await readMemoContent(dataDir, entry.id),
  createdAt: entry.createdAt,
  updatedAt: entry.updatedAt,
});

export const createFsMemoRepository = (dataDir: string = resolveDataDir()): IMemoRepository => ({
  list: async () => {
    await ensureDataDir(dataDir);
    const index = await readIndex(dataDir);
    return Promise.all(index.memos.map((entry) => toMemo(dataDir, entry)));
  },

  get: async (id) => {
    await ensureDataDir(dataDir);
    const index = await readIndex(dataDir);
    const entry = index.memos.find((memo) => memo.id === id);
    return entry ? toMemo(dataDir, entry) : null;
  },

  count: async () => {
    await ensureDataDir(dataDir);
    const index = await readIndex(dataDir);
    return index.memos.length;
  },

  create: async (fields) => {
    await ensureDataDir(dataDir);
    const index = await readIndex(dataDir);
    const id = randomUUID();
    const now = new Date().toISOString();

    await writeFileAtomic(memoFilePath(dataDir, id), fields.content);
    await writeIndex(dataDir, {
      ...index,
      memos: [...index.memos, { id, createdAt: now, updatedAt: now }],
    });

    return { id: toMemoId(id), content: fields.content, createdAt: now, updatedAt: now };
  },

  patch: async (id, fields) => {
    await ensureDataDir(dataDir);
    const index = await readIndex(dataDir);
    const exists = index.memos.some((memo) => memo.id === id);
    if (!exists) return false;

    const now = new Date().toISOString();
    await writeFileAtomic(memoFilePath(dataDir, id), fields.content);
    await writeIndex(dataDir, {
      ...index,
      memos: index.memos.map((memo) => (memo.id === id ? { ...memo, updatedAt: now } : memo)),
    });

    return true;
  },

  delete: async (id) => {
    await ensureDataDir(dataDir);
    const index = await readIndex(dataDir);
    const exists = index.memos.some((memo) => memo.id === id);
    if (!exists) return false;

    await writeIndex(dataDir, { ...index, memos: index.memos.filter((memo) => memo.id !== id) });
    await deleteMemoFile(dataDir, id);

    return true;
  },
});
