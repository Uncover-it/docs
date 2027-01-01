import { type InferPageType, loader, update } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/lucide-icons";
import { defineDocs } from "fumadocs-mdx/macro";
import { openapi } from "@/lib/openapi";

// The hand-written pages: compiled by the `createMDX()` plugin in `next.config.ts`,
// each page's content loads when it renders (`page.data.load()`).
const docs = defineDocs({
  dir: "content/docs",
});

/**
 * The API reference pages, one per operation in `openapi.yaml`, generated at build
 * time without writing files. Their slugs are part of the public URL, so they're
 * pinned here rather than derived from the operation: a new endpoint fails the
 * build instead of landing on a URL nobody chose.
 */
const operationSlugs: Record<string, string> = {
  "get /api/balance": "balance",
  "post /private/upload": "upload",
  "get /private/sample/{hash}/exists": "exists",
  "get /private/sample/{hash}": "report",
  "get /private/sample/{hash}/static": "static-report",
  "get /private/sample/{hash}/dynamic": "dynamic-report",
};

/** The first paragraph of a Markdown description, for meta tags and search results. */
export function summarize(description: string | undefined): string | undefined {
  return description
    ?.split("\n\n", 1)[0]
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .trim();
}

const reference = update(
  await openapi.staticSource({
    // Next to the hand-written pages in `content/docs/api`.
    baseDir: "api",
    per: "operation",
    name(output) {
      const key =
        output.type === "operation"
          ? `${output.item.method} ${output.item.path}`
          : `${output.item.method} webhook:${output.item.name}`;

      const slug = operationSlugs[key];
      if (!slug) throw new Error(`No page slug configured for "${key}"`);
      return slug;
    },
  }),
)
  // An operation's description runs to several paragraphs and the reference page
  // already shows all of it, so the page's own description is just the first.
  .page((page) => ({
    ...page,
    data: { ...page.data, description: summarize(page.data.description) },
  }))
  .build();

// See https://fumadocs.dev/docs/headless/source-api
export const source = loader(
  { docs: docs.toFumadocsSource(), openapi: reference },
  {
    baseUrl: "/",
    plugins: [lucideIconsPlugin(), openapi.loaderPlugin()],
  },
);

export type DocsPage = InferPageType<typeof source>;

export function getPageImage(page: DocsPage) {
  const segments = [...page.slugs, "image.png"];

  return {
    segments,
    url: `/og/docs/${segments.join("/")}`,
  };
}
