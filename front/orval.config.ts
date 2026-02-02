import { defineConfig } from "orval";

const apiUrl =
  process.env.ORVAL_API_URL || "http://localhost:8000/api/docs-json";

export default defineConfig({
  api: {
    input: {
      target: apiUrl,
    },
    output: {
      mode: "tags-split",
      target: "./src/api/endpoints",
      schemas: "./src/api/model",
      client: "react-query",
      override: {
        mutator: {
          path: "./src/api/fetcher.ts",
          name: "fetcher",
        },
        query: {
          useQuery: true,
          useMutation: true,
        },
      },
    },
  },
});
