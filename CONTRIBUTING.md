# Working on davidaragundy.com

Use the Node.js version in `.node-version` and the [pnpm version](https://pnpm.io/installation) pinned in `package.json`. From the repository root, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Stop the development server before testing a production build.

## Content and discovery

- Add a post in `src/features/blog/posts` using a lowercase, hyphenated filename ending in `.mdx`. Copy the frontmatter from an existing post. Keep the slug stable and supply a unique title, summary and publication date in YYYY-MM-DD format. Only commit trusted MDX.
- Update project cards in `src/features/projects/data/projects.ts`. The projects page uses the same records for its structured data.
- Keep profile links and descriptions in `src/shared/constants/app.ts` consistent with visible content. Check the GitHub profile README when changing the bio.
- New top-level pages need their own canonical URL, RSS alternate and social metadata. Include indexable routes in `src/app/sitemap.ts`, which currently reads the main navigation and all posts. Keep Markdown copies out of the sitemap.

## Before opening a pull request

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

Check `/robots.txt`, `/sitemap.xml` and `/rss` against the published routes. Inspect page source for one canonical URL, a descriptive title, a social image and JSON-LD. Local builds intentionally use the production domain. For example, this request should return a Markdown response with a canonical Link header pointing to the HTML article.

```sh
curl -I http://localhost:3000/blog/welcome.md
```

After deployment, check the public URLs with the [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/). Use [Search Console](https://search.google.com/search-console/) to inspect indexing and submit the [sitemap](https://davidaragundy.com/sitemap.xml).

## Dependency updates

Run `pnpm outdated` and `pnpm audit`. Review release notes before changing major versions. For Next.js, follow the [upgrade guide](https://nextjs.org/docs/app/getting-started/upgrading) and check the version-specific documentation in `node_modules/next/dist/docs/app`. Review the lockfile, repeat the frozen install and run the checks above.

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) for commit messages and the squash PR title. Include the reason for the change and test results in the PR.
