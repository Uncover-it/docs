import { docsLLMs } from "@/lib/llms";

// The Markdown files for agents: `/llms.txt`, `/llms-full.txt` and `<page>.md`.
// Pages themselves are rendered by `[[...slug]]/page.tsx`.
export const dynamic = "force-static";
export const dynamicParams = false;

export async function GET(
  _request: Request,
  props: RouteContext<"/[...slug]">,
) {
  const { slug } = await props.params;
  const response = await docsLLMs.serve(`/${slug.join("/")}`);

  return response ?? new Response("Not Found", { status: 404 });
}

export async function generateStaticParams() {
  const files = await docsLLMs.files();

  return files.map((file) => ({ slug: file.slice(1).split("/") }));
}
