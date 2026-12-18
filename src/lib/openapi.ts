import { createOpenAPI } from "fumadocs-openapi/server";

export const openapi = createOpenAPI({
  // Resolved from the project root. The API reference pages are generated from it.
  input: ["./openapi.yaml"],
});
