# stickymd 仕様詳細

macOS メニューバーに常駐し、最大6件のマークダウンメモを一覧と編集の2画面で扱うアプリ。
技術構成と設計判断は [designdoc.md](./designdoc.md) に記す。

## 全体挙動

- メニューバー右上のトレイアイコンをクリックすると、アイコン直下にパネル（960×680）が開閉する（トグル。フォーカスを失うと隠れる）
- 一覧画面と編集画面はアプリ内遷移で切り替える
- Dock には表示しない
- トレイメニューから「ウィンドウを開く」「stickymd を終了」を選べる
- 起動時に通常ウィンドウも1枚開き、パネルと同じ UI を表示する。Deno Desktop の制約により preload からウィンドウを隠すとアプリごと終了するため、隠さず表示したままにしている

## メモ

| 項目 | 仕様 |
| --- | --- |
| 上限 | 6件。7件目は作成できない |
| 形式 | マークダウン（CommonMark + GFM） |
| タイトル | `content` 先頭の空でない行から導出。行頭の `#` 記号と空白は除去する。全行が空なら「無題」 |
| 並び順 | 作成日時の昇順で固定。並び替え機能はない |
| 空メモ | 許容する（新規作成直後は空） |

## 画面仕様

### 一覧画面（`/`）

2行 × 3列のカードグリッド（[ラフ画](./rough-sketch.png) 左）。

- メモをカードとして最大6枚表示する。カードには導出タイトルと本文冒頭の抜粋を表示する
- メモが6件未満のとき、末尾に「＋（新規作成）」カードを1枚表示する
  - クリックで空メモを作成し、その編集画面へ遷移する
- カードのクリックでそのメモの編集画面へ遷移する
- 各カードに削除操作を置く。誤操作防止のため確認を1段挟む。確認はカード内の2段階クリックで実現し、OS ネイティブの confirm ダイアログは使わない（webview ごとに異なるダイアログ実装へ依存しないためである）
- 6件到達時は「＋」カードを表示しない（作成導線が消えることが上限の表現）

### 編集画面（`/memos/[memoId]`）

ヘッダー（一覧に戻る / edit・preview 切替）+ 本文エリア（[ラフ画](./rough-sketch.png) 右）。

- ヘッダー左: 「一覧に戻る」。クリックで一覧画面へ遷移する（遷移前に未保存分を flush）
- ヘッダー右: `edit` / `preview` の切替ボタン。現在のモードを強調表示する
- edit モード: 等幅フォントの textarea でマークダウン原文を編集する
- preview モード: マークダウンをレンダリング表示する（見出し・リスト・コードブロック・GFM テーブル）。編集不可
- 初期表示は edit モード
- 存在しない `memoId` は 404（`notFound()`）とする

### 自動保存

- 入力のたびに保存をスケジュールし、1秒のデバウンスで `PUT /api/memos/{id}` に送る
- 以下のタイミングでデバウンスを待たず即時 flush する
  - エディタの unmount（一覧へ戻る・画面遷移）
  - `beforeunload`（ウィンドウを閉じる）
- 保存状態をヘッダー付近に表示する: `保存中…` / `保存済み` / `保存に失敗しました`
- 保存失敗時は編集内容を破棄せず、次の入力で再試行する

## API 仕様

契約は `typespec/main.tsp` が source of truth。ここでは確定させる入出力を記す。

### 共通

- Content-Type: `application/json`
- エラーレスポンス: `{ "code": string, "message": string }`

### エンドポイント

| メソッド / パス | 成功 | 業務エラー |
| --- | --- | --- |
| `GET /api/memos` | 200 `Memo[]`（作成日時昇順・最大6件） | なし |
| `POST /api/memos` | 201 `Memo` | 409 `MEMO_LIMIT_REACHED` |
| `GET /api/memos/{memoId}` | 200 `Memo` | 404 `MEMO_NOT_FOUND` |
| `PUT /api/memos/{memoId}` | 204 | 404 `MEMO_NOT_FOUND` |
| `DELETE /api/memos/{memoId}` | 204 | 404 `MEMO_NOT_FOUND` |

### スキーマ

```
Memo {
  id: string        // UUID v4
  content: string   // マークダウン原文
  createdAt: string // ISO 8601 (UTC)
  updatedAt: string // ISO 8601 (UTC)
}

POST /api/memos   body: { content?: string }   // 省略時は空文字
PUT  /api/memos/{memoId}  body: { content: string }
```

- バリデーション違反（`content` が string でない等)は 400 `VALIDATION_ERROR`
- 予期しない失敗（fs 故障等）は 500 `INTERNAL_ERROR`

## データ仕様

保存先は `~/Library/Application Support/stickymd/`（`STICKYMD_DATA_DIR` で上書き可）。

```
index.json
{
  "version": 1,
  "memos": [
    { "id": "<uuid>", "createdAt": "<iso8601>", "updatedAt": "<iso8601>" }
  ]
}

memos/<id>.md    # マークダウン原文そのまま（フロントマターなし）
```

- `index.json` の並びが一覧の並び（作成日時昇順）
- `.md` と `index.json` の書き込みはアトミック（一時ファイル + rename）
- 起動時にディレクトリがなければ作成する。`index.json` に対応する `.md` がない・またはその逆の場合、`index.json` を正として扱い、孤児 `.md` は無視する

## デザイン

- デザイントークンは [nextjs-sandbox の globals.css](https://github.com/daitasu/nextjs-sandbox/blob/44c766e0/src/app/globals.css) に従う（色 6 系統 × 10 段階、spacing 8px 基調、text 12〜32、radius、shadow）
- フォント: IBM Plex Sans → ヒラギノ角ゴシック系のフォールバック（トークン定義のまま）
- 基調はラフ画に合わせた白ベース + gray 系。アクセント（選択中タブ・保存状態等）は blue 系を使う
- ウィンドウサイズ: 960 × 680 目安（spike で webview の挙動を見て確定）

## やらないこと

- メモの同期、クラウド保存、検索、並び替え、複数ウィンドウ、画像添付、i18n、自動更新（designdoc の「やらないこと」と同一）
- ショートカットキー、メモのピン留め、ゴミ箱（削除は即時で復元なし）
