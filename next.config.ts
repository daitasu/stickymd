import { createVanillaExtractPlugin } from "@vanilla-extract/next-plugin";
import type { NextConfig } from "next";

const withVanillaExtract = createVanillaExtractPlugin();

const nextConfig: NextConfig = {
  experimental: {
    // Deno の CJS ローダーが minify 済みサーバチャンクの解析に失敗するため無効化する
    // （deno desktop はビルド・実行とも Deno 経由。ローカルアプリのため性能影響は無視できる）
    serverMinification: false,
  },
};

export default withVanillaExtract(nextConfig);
