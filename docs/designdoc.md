# stickymd 技術設計

macOS メニューバー常駐のマークダウンメモアプリ。最大6件のメモを一覧と編集の2画面で扱う。
機能仕様は [spec.md](./spec.md) に置き、本書は技術構成と設計判断を記す。

## 技術スタック

| 領域 | 採用 | 備考 |
| --- | --- | --- |
| ランタイム / デスクトップ化 | Deno 2.9+（`deno desktop`） | OS webview + `Deno.BrowserWindow` |
| フロントエンド | Next.js 15 系（App Router） | `deno desktop` の Next.js 統合が `npm:next@^15` を要求するため 16 系は使えない（spike で確認） |
| スタイリング | vanilla-extract | デザイントークンは [nextjs-sandbox の globals.css](https://github.com/daitasu/nextjs-sandbox/blob/44c766e0/src/app/globals.css) を移植 |
| API 契約 | TypeSpec → OpenAPI → orval | クライアントコードは orval で生成 |
| テスト | vitest | |
| lint / format | oxlint / oxfmt | |
| デバウンス | lodash-es `debounce` | 即時保存のための `flush()` が必要（後述） |

npm 依存は package.json で管理し、`npm install` でフラットな node_modules を作って Deno から使う（`nodeModulesDir: "manual"`）。Deno 標準の `"auto"`（シンボリックリンク型レイアウト）は Next.js のビルドがワークスペースルートを誤認して失敗するため使わない（spike で確認）。Node.js の役割はパッケージインストールのみで、実行はすべて Deno が担う。

## プロセス構成

単一の Next.js アプリを `deno desktop` が起動し、OS webview が localhost の Next.js サーバへ接続する。

```
┌─ deno desktop ────────────────────────────┐
│  Deno.BrowserWindow (OS webview)          │
│      │ http (localhost, 自動採番ポート)     │
│  Next.js server                           │
│   ├─ RSC / ページ配信                      │
│   └─ Route Handlers (= controller 層)     │
│        └─ usecase → repository → fs       │
└───────────────────────────────────────────┘
                     │ read/write
   ~/Library/Application Support/stickymd/
```

バックエンドを別プロセスに分けない。デスクトップアプリではプロセスが増えるほどライフサイクル管理（起動順、終了処理、ポート衝突）が複雑になる一方、本アプリの API はメモ CRUD のみで分離の利点がないためである。

### spike 検証結果（2026-08-04）

`deno desktop` は experimental のため、本実装の前に最小構成で検証した。

| 確認項目 | 結果 |
| --- | --- |
| Next.js App Router の起動 | 成功。自動検出 → `deno task build`（要定義: `next build`）→ `.app` バンドル生成 → 起動でウィンドウが開き、Next.js サーバが応答 |
| Next.js のバージョン | 生成エントリが `npm:next@^15` を import するため **15 系必須**。16 系はエントリの解決で失敗 |
| node_modules レイアウト | `nodeModulesDir: "auto"` は Next.js ビルドが失敗。`"manual"` + `npm install` で成功 |
| unstable フラグ | `["detect-cjs", "node-globals", "unsafe-proto", "sloppy-imports"]` で動作 |
| 実行時パーミッション | `--allow-env --allow-sys --allow-read --allow-write --allow-net` |
| tray / Dock API | `Deno.Tray` + `attachPanel`（トレイクリックでトグル）、`Deno.dock.setVisible(false)` が動作 |
| oxfmt / oxlint | oxfmt 0.61.0 / oxlint 1.76.0 が Deno の npm 互換で動作 |

tray と Dock の制御は、Next.js 自動検出モードでは本体エントリに手を入れられないため `--preload desktop/tray.ts` で組み込む。desktop API の型は `deno.desktop` lib が提供し、tsc の対象からは外して `deno check`（`deno task desktop:check`）で検証する。

Desktop 統合フェーズで追加で確定した制約:

- **サーバチャンクの minify 無効化が必要**: Deno の CJS ローダーが minify 済みの `.next/server` チャンク（API route）の読み込みに `SyntaxError` で失敗する。`next.config.ts` で `experimental.serverMinification: false` を設定して回避（負荷によらず再現したため、環境要因ではなく非互換）
- **実行時パーミッションに `--allow-ffi --allow-run` が追加で必要**: `next start` が `next.config.ts`（TypeScript）の変換に SWC のネイティブバイナリを FFI で読み込むため
- **preload からの `win.hide()` は使えない**: 起動時ウィンドウを隠すとアプリごと終了する（実測）。そのため起動時ウィンドウは表示したままとし、常駐の主 UI はトレイパネルが担う
- **非対話シェルからの `.app` 起動は不安定**（同一バイナリで生存と即終了が入れ替わる）。トレイ操作を含む対話的な動作確認は手動検証に委ねる

tray 常駐の組み込みが実現できない場合は通常ウィンドウアプリとして完成させ、常駐化は Deno Desktop の成熟後に対応する（設計レビューで受容したリスク）。`.app` バンドルは node_modules を同梱するため 360MB 程度になる。サイズ削減は本プロジェクトの目的外とし追わない。

## ディレクトリ構成

```
stickymd/
├── docs/                        # 本書・spec
├── typespec/
│   └── main.tsp                 # API 定義（契約の source of truth）
├── orval.config.ts
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx             # 一覧画面
│   │   ├── memos/[memoId]/
│   │   │   └── page.tsx         # 編集画面
│   │   └── api/memos/
│   │       ├── route.ts         # GET(list) / POST
│   │       └── [memoId]/route.ts # GET / PUT / DELETE
│   ├── server/                  # バックエンド（server-only）
│   │   ├── domain/
│   │   │   ├── entity/Memo.ts
│   │   │   └── repository/IMemoRepository.ts
│   │   ├── usecase/             # I(動詞)(目的語) インターフェース
│   │   ├── interactor/          # usecase 実装
│   │   ├── infrastructure/
│   │   │   └── repository/FsMemoRepository.ts
│   │   └── di.ts                # composition root
│   ├── generated/api/           # orval 生成物（コミットする）
│   ├── components/              # 画面部品（*.css.ts を同居）
│   └── styles/
│       ├── theme.css.ts         # デザイントークン
│       └── global.css.ts
├── deno.json                    # tasks・unstable フラグ
├── package.json                 # npm 依存
└── vitest.config.ts
```

## バックエンド設計（Clean Architecture）

依存は内側（domain）に向ける。domain / usecase / interactor は Next.js にも fs にも依存しない。

```
controller (Route Handler)
  → usecase (interface) ← interactor (実装)
      → domain/entity・domain/repository (interface)
          ← infrastructure/repository (fs 実装)
```

### entity

```typescript
type Memo = {
  readonly id: MemoId
  readonly content: string      // マークダウン原文
  readonly createdAt: string    // ISO 8601
  readonly updatedAt: string
}
```

タイトルは持たせない。`content` から導出できる値をフィールドに持つと、更新経路によって矛盾するためである。導出規則は spec.md に定め、実装は純関数 `deriveTitle(content)` として `src/lib/` に置き、一覧カードと編集画面の表示側で使う。

### repository

```typescript
interface IMemoRepository {
  list(): Promise<readonly Memo[]>          // 作成日時昇順
  get(id: MemoId): Promise<Memo | null>
  count(): Promise<number>
  create(fields: { content: string }): Promise<Memo>
  patch(id: MemoId, fields: { content: string }): Promise<boolean>  // false = 対象なし
  delete(id: MemoId): Promise<boolean>
}
```

repository の標準語彙（get / create / patch / delete）に、全件列挙の `list` を加える。検索やページングはスコープ外のため、`list()` に絞り込みのパラメータは持たせない。

### usecase / interactor

1 usecase = 1 業務操作。`execute` のみを持つ。

| usecase | 戻り値 | 備考 |
| --- | --- | --- |
| `IListMemos` | `readonly Memo[]` | |
| `IGetMemo` | `Memo \| null` | |
| `ICreateMemo` | `Result<Memo, 'MEMO_LIMIT_REACHED'>` | 上限6件の判定は interactor が持つ |
| `IUpdateMemoContent` | `Result<void, 'MEMO_NOT_FOUND'>` | |
| `IDeleteMemo` | `Result<void, 'MEMO_NOT_FOUND'>` | |

業務上ありうる失敗（上限超過・対象なし）は throw せず戻り値の `Result` で表現する。throw は異常系（fs 故障等）のみとし、controller 最上位で 500 に変換する。

### controller（Route Handler）

Route Handler はリクエストの解釈、バリデーション、interactor 呼び出し、HTTP への変換だけを行う。ビジネスロジックを持たない。DI は `server/di.ts` の composition root でシングルトン組み立てとする。リクエストごとの生成が必要になる状態（認証等）が存在しないためである。

## データ永続化

保存先: `~/Library/Application Support/stickymd/`（`STICKYMD_DATA_DIR` 環境変数で上書き可。テスト・開発用）。

```
stickymd/
├── index.json          # { version: 1, memos: [{ id, createdAt, updatedAt }] }
└── memos/
    └── <id>.md         # マークダウン原文そのまま
```

- 1メモ = 1 `.md` ファイル。外部エディタや grep で直接読めることを重視した
- 順序・日時などのメタ情報は `index.json` に分離し、`.md` にはフロントマターを持ち込まない
- 書き込みは一時ファイル + rename のアトミック書き（自動保存が1秒間隔で走るため、書き込み途中のファイルが読まれる事故を防ぐ）
- 排他制御はしない。書き込みプロセスは Next.js サーバ単一であり、Route Handler 内の read-modify-write が並ぶ余地は自動保存のデバウンスで実質潰れている。残るリスクは受容する

## API 設計

契約は `typespec/main.tsp` を source of truth とし、OpenAPI を経由して orval でクライアントを生成する。エンドポイント詳細は spec.md に記す。

- リソースは `memos` のみ。REST（名詞 + HTTP メソッド）で設計する
- 一覧のページネーションは省略する。上限6件が仕様上の不変条件であるため（「一覧は必ずページネーションする」という一般原則からの意図的な逸脱）
- エラーは `{ code: string, message: string }`。業務エラーのステータスは 404（対象なし）/ 409（上限超過）

## フロントエンド設計

### データ取得と更新の方針

| 操作 | 経路 | 理由 |
| --- | --- | --- |
| 一覧・編集画面の初期表示 | Server Component → usecase 直接呼び出し（server-only のデータ取得層経由） | 自プロセスの API への self-fetch は HTTP 往復と実行時ポート解決を増やすだけで利点がない |
| 作成・保存・削除 | Client Component → orval 生成クライアント → Route Handler | ユーザー操作起点の更新。契約駆動（TypeSpec）に乗せる |
| 更新後の画面反映 | `router.refresh()` | RSC を再取得する標準手段 |

更新系を Server Actions ではなく REST + orval にするのは、API 契約を TypeSpec に一元化する本プロジェクトの要件による（Server Actions は TypeSpec の契約に乗らない）。読み取り系（GET）の Route Handler は UI からは呼ばれないが、契約には定義する。更新系だけを持つ歪な REST リソースを避け、curl での動作確認と契約テストに使うためである。

### コンポーネント構成

- 一覧画面（`/`）: Server Component。カードグリッドは表示のみ。新規作成ボタンと削除操作だけを末端の Client Component に切り出す
- 編集画面（`/memos/[memoId]`）: 初期 content を RSC で取得し、エディタ本体 `MemoEditor`（Client Component）に渡す。edit / preview の切替・自動保存は `MemoEditor` 内に閉じる
- プレビューは `react-markdown` で描画する。raw HTML を描画しないデフォルト挙動を維持し、XSS 面を持ち込まない

### 自動保存

- `lodash-es/debounce`（wait 1000ms）で `PUT /api/memos/{id}` を間引く
- unmount、`beforeunload`、一覧への遷移の各タイミングで `flush()` して編集ロストを防ぐ
- 保存状態（保存中 / 保存済み / 失敗）をエディタ上に表示する

### スタイリング

- vanilla-extract の `createGlobalTheme` で nextjs-sandbox の globals.css のトークン（色 6 系統 × 10 段階、spacing、font size、radius、shadow）を `styles/theme.css.ts` に移植する
- Tailwind は使わない（トークンの出典が Tailwind v4 の `@theme` 形式なだけで、値のみ引き継ぐ）
- コンポーネント固有のスタイルは `*.css.ts` を同ディレクトリに置く

## テスト戦略（vitest）

| 対象 | 方法 |
| --- | --- |
| domain（`deriveTitle` 等の純関数） | 単体テスト |
| interactor | repository をインメモリ実装に差し替えて単体テスト |
| `FsMemoRepository` | 一時ディレクトリ（`STICKYMD_DATA_DIR`）に対する実 fs テスト |
| `MemoEditor`（デバウンス保存・flush） | @testing-library/react + jsdom、fake timers |

Route Handler は interactor 呼び出しと HTTP 変換しか持たないため、E2E 相当の検証は実装後の browser-verifier（実画面操作）に委ねる。

## 開発ワークフロー

```
deno task dev        # next dev（ブラウザで開発）
deno task desktop    # deno desktop . （webview で起動確認）
deno task api:gen    # tsp compile → orval（契約変更時）
deno task test       # vitest run
deno task lint       # oxlint
deno task fmt        # oxfmt
```

orval 生成物（`src/generated/`）はコミットする。ビルドのたびに生成ツールの実行を要求しないためと、契約変更の diff をレビュー可能にするためである。

## やらないこと

- メモの同期、クラウド保存、検索、並び替え UI、複数ウィンドウ、画像添付
- i18n（UI 文言は日本語固定）
- 自動更新（`Deno.autoUpdate()`）。配布を始めるときに検討する
