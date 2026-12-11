# Uncover it docs

The public documentation of the Uncover it API, at [docs.uncoverit.org](https://docs.uncoverit.org). It is a [Fumadocs](https://fumadocs.dev) site built as a [Next.js static export](https://nextjs.org/docs/app/guides/static-exports): every page, search index, image and Markdown file is generated at build time, so it needs no server.

## Commands

| Command               |                                               |
| --------------------- | --------------------------------------------- |
| `bun install`         | Install the dependencies                      |
| `bun run dev`         | Start the dev server on http://localhost:3000 |
| `bun run build`       | Build the site into `out/`                    |
| `bun run start`       | Serve `out/`                                  |
| `bun run types:check` | Generate Next's route types and type-check    |
| `bun run lint`        | Check formatting and lint with Biome          |
| `bun run format`      | Format with Biome                             |

Pushing to `master` builds and deploys the site to GitHub Pages ([.github/workflows/nextjs.yml](.github/workflows/nextjs.yml)).

## Where things are

| Path                           |                                                                                              |
| ------------------------------ | -------------------------------------------------------------------------------------------- |
| `content/docs/`                | The pages, in MDX. `meta.json` files set the order and titles in the sidebar                 |
| `openapi.yaml`                 | The HTTP endpoints. Their pages under `/api` are generated from it                           |
| `src/lib/source.ts`            | Loads the MDX pages and the OpenAPI pages into one source, and sets the OpenAPI pages' slugs |
| `src/lib/llms.ts`              | Turns every page into Markdown, for `llms.txt`, `llms-full.txt` and `<page>.md`              |
| `src/lib/openapi-llm.ts`       | Writes an OpenAPI operation as Markdown                                                      |
| `src/app/[[...slug]]/page.tsx` | Renders a page, and the redirects from old URLs                                              |
| `src/app/[...slug]/route.ts`   | Serves the Markdown files                                                                    |
| `src/app/api/search/route.ts`  | Builds the static search index                                                               |
| `src/app/og/docs/`             | Generates each page's Open Graph image                                                       |
| `src/lib/layout.shared.tsx`    | The navigation shared by every layout                                                        |

## Writing pages

Add an `.mdx` file under `content/docs/` with a `title` and `description` in its front matter, and add it to the folder's `meta.json`. Top-level pages also take an `icon`, the name of a [Lucide](https://lucide.dev/icons) icon. Fumadocs components such as `<Callout>`, `<Cards>`, `<Steps>`, `<Tabs>` and `<TypeTable>` work without imports ([src/mdx-components.tsx](src/mdx-components.tsx)).

### API endpoints

Endpoints are documented in `openapi.yaml`, not in MDX. Each operation becomes a page under `/api`. Its slug comes from `operationSlugs` in [src/lib/source.ts](src/lib/source.ts), so a new operation needs an entry there (the build fails without one) and in [content/docs/api/meta.json](content/docs/api/meta.json). The operation's `summary` is the page title, and the first paragraph of its `description` is the page description.

### Renaming a page

Add the old slug to `moved` in [src/app/[[...slug]]/page.tsx](src/app/[[...slug]]/page.tsx). The old URL then gets a page that redirects to the new one.

## For LLMs

The build writes `/llms.txt` (an index of every page), `/llms-full.txt` (every page in one file) and a Markdown copy of each page at its URL plus `.md` (`/index.md` for the home page). Every page also links its Markdown copy, and has a button to copy it or open it in an AI chat.
