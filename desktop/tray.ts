/// <reference lib="deno.ns" />
/// <reference lib="deno.unstable" />
/// <reference lib="deno.desktop" />

// stickymd をメニューバー常駐化する。`deno desktop --preload` で本体（Next.js）より先に実行される。
// Next.js 自動検出モードでは本体エントリに手を入れられないため、常駐化の処理はこのファイルに閉じる。
// アイコンは .app バンドルへのファイル同梱に依存しないよう base64 で埋め込む。

const WINDOW_WIDTH = 960;
const WINDOW_HEIGHT = 680;

// scratchpad/tray-icon(-dark).svg から sips で生成した 22x22 PNG
const TRAY_ICON_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAABYAAAAWCAYAAADEtGw7AAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAFqADAAQAAAABAAAAFgAAAAAcITNaAAAAvUlEQVQ4Ee2U0Q3DIAxEXZRFGKdDwCxMkQ7AKAzCR/eA+pCI2tS0CUk/kHqSRTD4BQ4E0ci68uLvHLkzUAvGm45A62LAKLrUD24xeIYKU51BkhiTlEROa03GGFJK/ndKibz3FGNsIZZ89am01trMxbkljGEOV6+jAMfzWDaQN8PbJPjIViyBPvJb1Dy8EAI5514OD2Dkt2gYj2/SbtbXZm9/lqDI7QU9z29CAe59hD5CAe55Nr9CAf7rNw48AGIgsBB99DfPAAAAAElFTkSuQmCC";
const TRAY_ICON_DARK_PNG =
  "iVBORw0KGgoAAAANSUhEUgAAABYAAAAWCAYAAADEtGw7AAAAAXNSR0IArs4c6QAAAERlWElmTU0AKgAAAAgAAYdpAAQAAAABAAAAGgAAAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAAFqADAAQAAAABAAAAFgAAAAAcITNaAAAAxklEQVQ4Ee2UwQ3DIAxFDeoY7SGDMECGYJdM0Z4TBuOQzhHqX4UqEIgiqz0g1ZIV/MFP4juCqNkIIfScM6c00NtHA1RcsDjz+hpr4feplLqhdwsOQljSxuA3UyfqF4tLjeW9J+ccLctSPKK1JmstdV1X3P+I+cTGcQx8K9hTTOzhTB4R2J7H1eFN00TwEUOOiRr6magOzxhDwzAkwwMY+ploxuPH7jb5byOo7zsoBAFo21KGrmDpy1aHrmDJs3kMBfgfP3PgBTkojLYC8DSrAAAAAElFTkSuQmCC";

const decodePng = (base64: string): Uint8Array => {
  const binary = atob(base64);
  return Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0);
};

const resolveServeUrl = (): string | null => {
  // 例: "tcp:127.0.0.1:53337"（desktop ランタイムがサーバのポートを決めて設定する）
  const address = Deno.env.get("DENO_SERVE_ADDRESS");
  if (!address) return null;
  const port = address.split(":").at(-1);
  if (!port || !/^\d+$/.test(port)) return null;
  return `http://127.0.0.1:${port}/`;
};

const setupTray = () => {
  // 最初の BrowserWindow 構築は起動時ウィンドウの「採用」になる（新規ウィンドウは開かない）
  const win = new Deno.BrowserWindow({
    title: "stickymd",
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT,
  });

  Deno.dock.setVisible(false);

  const tray = new Deno.Tray();
  tray.setIcon(decodePng(TRAY_ICON_PNG));
  tray.setIconDark(decodePng(TRAY_ICON_DARK_PNG));
  tray.setTooltip("stickymd");

  const serveUrl = resolveServeUrl();
  const panel = serveUrl
    ? tray.attachPanel({ url: serveUrl, width: WINDOW_WIDTH, height: WINDOW_HEIGHT })
    : null;

  // 起動時ウィンドウは表示したままにする。preload からの win.hide() は Next.js 自動検出モードでは
  // アプリごと終了してしまうため使えない（実測。experimental な挙動として受容し、常駐の主 UI は
  // トレイクリックでトグルされるパネルが担う）
  tray.setMenu([
    { item: { label: "ウィンドウを開く", id: "open", enabled: true } },
    { item: { label: "stickymd を終了", id: "quit", enabled: true } },
  ]);

  console.log(`[stickymd] tray ready (panel=${panel !== null}, url=${serveUrl ?? "n/a"})`);

  tray.addEventListener("menuclick", (event) => {
    if (event.detail.id === "open") {
      win.show();
      win.focus();
    }
    if (event.detail.id === "quit") {
      Deno.exit(0);
    }
  });
};

if ("Tray" in Deno && "BrowserWindow" in Deno) {
  setupTray();
} else {
  // deno desktop 以外（next dev 等）で読み込まれた場合は何もしない
  console.warn("[stickymd] desktop runtime ではないため tray 常駐をスキップした");
}
