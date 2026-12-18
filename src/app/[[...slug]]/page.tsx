import { getPageImage, source } from "@/lib/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/docs/page";
import { notFound } from "next/navigation";
import { getMDXComponents } from "@/mdx-components";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import type { TOCItemType } from "fumadocs-core/toc";
import { createRelativeLink } from "fumadocs-ui/mdx";
import { OpenAPIPage } from "@/components/api-page";
import { markdownPath } from "@/lib/llms";

const repository = "https://github.com/Uncover-it/docs/blob/master";

// Pages that moved when the docs were restructured. A static export can't send
// redirects (and `redirect()` only works once JavaScript runs), so each old URL
// gets a page that refreshes to the new one.
const moved: Record<string, string> = {
  "api/manual/fetch-balance": "/api/balance",
  "api/manual/upload-file": "/api/upload",
  "api/manual/static-analysis-report": "/api/report",
  "api/manual/websockets": "/api/websocket",
  "api/packages/npm": "/packages/npm",
  "api/packages/pypi": "/packages/pypi",
};

function movedTo(slug: string[] | undefined): string | undefined {
  return moved[slug?.join("/") ?? ""];
}

export default async function Page(props: PageProps<"/[[...slug]]">) {
  const params = await props.params;

  const target = movedTo(params.slug);
  if (target) {
    return (
      <DocsPage>
        {/* React hoists this into <head>. */}
        <meta httpEquiv="refresh" content={`0; url=${target}`} />
        <DocsTitle>This page has moved</DocsTitle>
        <DocsBody>
          <p>
            It is now at <a href={target}>{target}</a>.
          </p>
        </DocsBody>
      </DocsPage>
    );
  }

  const page = source.getPage(params.slug);
  if (!page) notFound();

  const markdownUrl = markdownPath(page.url);
  const githubUrl =
    page.type === "openapi"
      ? `${repository}/openapi.yaml`
      : `${repository}/content/docs/${page.path}`;

  let toc: TOCItemType[];
  let body: ReactNode;

  if (page.type === "openapi") {
    toc = page.data.toc;
    // The operation's description opens the page, so the summary isn't repeated above it.
    body = <OpenAPIPage {...page.data.getOpenAPIPageProps()} />;
  } else {
    const content = await page.data.load();
    const MDX = content.body;
    toc = content.toc;
    body = (
      <MDX
        components={getMDXComponents({
          a: createRelativeLink(source, page),
        })}
      />
    );
  }

  return (
    <DocsPage
      toc={toc}
      full={page.data.full}
      tableOfContent={{ style: "clerk" }}
    >
      <div
        aria-hidden
        className="absolute inset-0 isolate contain-strict -z-20"
      >
        <div className="w-140 h-320 -translate-y-87.5 absolute left-0 top-0 -rotate-45 rounded-full bg-[radial-gradient(68.54%_68.72%_at_55.02%_31.46%,hsla(0,0%,85%,.08)_0,hsla(0,0%,55%,.02)_50%,hsla(0,0%,45%,0)_80%)]" />
        <div className="h-320 absolute left-0 top-0 w-60 -rotate-45 rounded-full bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.06)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)] [translate:5%_-50%]" />
        <div className="h-320 -translate-y-87.5 absolute left-0 top-0 w-60 -rotate-45 bg-[radial-gradient(50%_50%_at_50%_50%,hsla(0,0%,85%,.04)_0,hsla(0,0%,45%,.02)_80%,transparent_100%)]" />
      </div>
      <DocsTitle>{page.data.title}</DocsTitle>
      {page.type !== "openapi" && (
        <DocsDescription className="mb-0">
          {page.data.description}
        </DocsDescription>
      )}
      <div className="flex flex-row gap-2 items-center border-b pt-2 pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
      </div>
      <DocsBody>{body}</DocsBody>
    </DocsPage>
  );
}

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...source.generateParams(),
    ...Object.keys(moved).map((path) => ({ slug: path.split("/") })),
  ];
}

export async function generateMetadata(
  props: PageProps<"/[[...slug]]">,
): Promise<Metadata> {
  const params = await props.params;

  const target = movedTo(params.slug);
  if (target) {
    return {
      title: "Moved",
      alternates: { canonical: target },
      robots: { index: false },
    };
  }

  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    alternates: {
      canonical: page.url,
      types: { "text/markdown": markdownPath(page.url) },
    },
    title: page.data.title,
    description: page.data.description,
    openGraph: {
      images: getPageImage(page).url,
    },
  };
}
