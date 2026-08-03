import { randomUUID } from "node:crypto";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import * as path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { toMemoId } from "../../domain/entity/Memo";
import { createFsMemoRepository } from "./FsMemoRepository";

describe("createFsMemoRepository", () => {
  let dataDir: string;

  beforeEach(async () => {
    dataDir = await mkdtemp(path.join(tmpdir(), "stickymd-test-"));
  });

  afterEach(async () => {
    await rm(dataDir, { recursive: true, force: true });
  });

  describe("初期化", () => {
    it("初回アクセスでディレクトリと index.json (version 1) を作成する", async () => {
      const repository = createFsMemoRepository(dataDir);

      await repository.list();

      const index = JSON.parse(await readFile(path.join(dataDir, "index.json"), "utf-8"));
      expect(index).toEqual({ version: 1, memos: [] });
    });
  });

  describe("create / get / list", () => {
    it("作成したメモを取得・一覧できる", async () => {
      const repository = createFsMemoRepository(dataDir);

      const memo = await repository.create({ content: "hello" });

      expect(await repository.get(memo.id)).toEqual(memo);
      expect(await repository.list()).toEqual([memo]);
      const savedContent = await readFile(path.join(dataDir, "memos", `${memo.id}.md`), "utf-8");
      expect(savedContent).toBe("hello");
    });

    it("作成日時昇順（= 作成順）で一覧する", async () => {
      const repository = createFsMemoRepository(dataDir);

      const first = await repository.create({ content: "first" });
      const second = await repository.create({ content: "second" });

      expect((await repository.list()).map((memo) => memo.id)).toEqual([first.id, second.id]);
    });
  });

  describe("count", () => {
    it("作成した件数を返す", async () => {
      const repository = createFsMemoRepository(dataDir);
      await repository.create({ content: "a" });
      await repository.create({ content: "b" });

      expect(await repository.count()).toBe(2);
    });
  });

  describe("patch", () => {
    it("存在する id の content と updatedAt を更新する", async () => {
      const repository = createFsMemoRepository(dataDir);
      const memo = await repository.create({ content: "before" });

      const patched = await repository.patch(memo.id, { content: "after" });

      expect(patched).toBe(true);
      const updated = await repository.get(memo.id);
      expect(updated?.content).toBe("after");
      expect(updated?.createdAt).toBe(memo.createdAt);
    });

    it("存在しない id は false を返し、index を変更しない", async () => {
      const repository = createFsMemoRepository(dataDir);
      await repository.create({ content: "x" });

      const patched = await repository.patch(toMemoId(randomUUID()), { content: "y" });

      expect(patched).toBe(false);
      expect(await repository.count()).toBe(1);
    });
  });

  describe("delete", () => {
    it("存在する id を削除し、.md ファイルも削除する", async () => {
      const repository = createFsMemoRepository(dataDir);
      const memo = await repository.create({ content: "x" });

      const deleted = await repository.delete(memo.id);

      expect(deleted).toBe(true);
      expect(await repository.get(memo.id)).toBeNull();
      await expect(
        readFile(path.join(dataDir, "memos", `${memo.id}.md`), "utf-8"),
      ).rejects.toThrow();
    });

    it("存在しない id は false を返す", async () => {
      const repository = createFsMemoRepository(dataDir);

      expect(await repository.delete(toMemoId(randomUUID()))).toBe(false);
    });
  });

  describe("アトミック書き", () => {
    it("書き込み後に一時ファイル (*.tmp) が残らない", async () => {
      const repository = createFsMemoRepository(dataDir);

      await repository.create({ content: "x" });

      const memoFiles = await readdir(path.join(dataDir, "memos"));
      expect(memoFiles.some((file) => file.endsWith(".tmp"))).toBe(false);
      expect(await readdir(dataDir)).not.toContain("index.json.tmp");
    });
  });

  describe("index.json との不整合", () => {
    it("index にあるが .md がない場合は content を空文字として扱う", async () => {
      const repository = createFsMemoRepository(dataDir);
      const memo = await repository.create({ content: "will be removed" });
      await rm(path.join(dataDir, "memos", `${memo.id}.md`));

      expect((await repository.get(memo.id))?.content).toBe("");
      expect((await repository.list())[0]?.content).toBe("");
    });

    it("index にない孤児 .md は一覧・取得に現れない", async () => {
      const repository = createFsMemoRepository(dataDir);
      await repository.list();
      await writeFile(path.join(dataDir, "memos", "orphan.md"), "orphan content");

      expect(await repository.list()).toEqual([]);
    });
  });
});
