import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

const alias = {
  "@": fileURLToPath(new URL("./src", import.meta.url)),
};

// vanilla-extract の *.css.ts は本来 @vanilla-extract/{next,vite}-plugin 等のバンドラ連携が
// setFileScope/endFileScope を呼んで評価する。vitest には対応する vite プラグインが無いため、
// 同じ処理を最小限自前で行う（依存追加はしない。既存の @vanilla-extract/css を使うのみ）。
const vanillaExtractFileScopeShim = (): Plugin => ({
  name: "vanilla-extract-file-scope-shim",
  transform(code, id) {
    const [filePath] = id.split("?");
    if (!filePath.endsWith(".css.ts")) return null;

    return {
      code: `import { setFileScope, endFileScope } from "@vanilla-extract/css/fileScope";\nsetFileScope(${JSON.stringify(filePath)});\n${code}\nendFileScope();\n`,
      map: null,
    };
  },
});

export default defineConfig({
  test: {
    projects: [
      {
        resolve: { alias },
        test: {
          name: "server",
          environment: "node",
          include: ["src/**/*.spec.ts"],
        },
      },
      {
        resolve: { alias },
        plugins: [react(), vanillaExtractFileScopeShim()],
        test: {
          name: "component",
          environment: "jsdom",
          include: ["src/**/*.spec.tsx"],
        },
      },
    ],
  },
});
