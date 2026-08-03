import { defineConfig } from "orval";

export default defineConfig({
  stickymd: {
    input: "tsp-output/@typespec/openapi3/openapi.yaml",
    output: {
      target: "src/generated/api/memos.ts",
      client: "fetch",
      mode: "single",
      httpClient: "fetch",
      clean: true,
    },
    hooks: {
      afterAllFilesWrite: "oxfmt",
    },
  },
});
