import { source } from "@/lib/source";
import { createFromSource } from "fumadocs-core/search/server";

// Exported once at build time and searched in the browser by `components/search.tsx`.
export const dynamic = "force-static";

export const { staticGET: GET } = createFromSource(source, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: "english",
});
