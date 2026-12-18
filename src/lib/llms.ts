import { llms } from "fumadocs-core/source/llms";
import { getOpenAPIText } from "@/lib/openapi-llm";
import { type DocsPage, source } from "@/lib/source";

// Processed Markdown ends each heading with its anchor, like `## Messages [#messages]`.
const headingAnchor = /^(#{1,6} .*?) \[#[\w-]+\]$/gm;

async function renderPage(page: DocsPage): Promise<string> {
  if (page.type === "openapi") {
    const { operations, webhooks } = page.data.getOpenAPIPageProps();
    const body = getOpenAPIText(
      page.data.getSchema().bundled,
      operations,
      webhooks,
      page.data.title,
    );

    // The operation's own description is part of the body.
    return [`# ${page.data.title}`, body].filter(Boolean).join("\n\n");
  }

  return [
    `# ${page.data.title}`,
    page.data.description,
    (await page.data.getText("processed")).replace(headingAnchor, "$1").trim(),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * The files for agents, served by `app/[...slug]/route.ts`: `/llms.txt`,
 * `/llms-full.txt`, and `<page>.md` for every page (`/index.md` for `/`).
 */
export const docsLLMs = llms(source, { renderPage });

/** The path of a page's Markdown file, as `docsLLMs` serves it. */
export function markdownPath(url: string): string {
  return url === "/" ? "/index.md" : `${url.replace(/\/$/, "")}.md`;
}
