# castle

A docs site built with [Vuesho](https://vuesho.dev).

## Development

From the workspace root, install dependencies and start the docs server. Edit pages in
`docs/content/`:

```sh
pnpm install
pnpm --filter docs dev
```

Run the workspace lint check and the Vuesho type check for Vue and Markdown files:

```sh
pnpm check
pnpm --filter docs types:check
```

Build the site into `docs/.output`, then preview it:

```sh
pnpm --filter docs build
pnpm --filter docs preview
```

`vuesho.config.ts` configures the site. Learn more in the
[documentation of Vuesho](https://vuesho.dev).

## Deploy to Vercel

Import the repository in Vercel, set **Root Directory** to `docs`, and keep **Include source files
outside of the Root Directory** enabled so Vercel can read the pnpm workspace and lockfile. Set the
framework preset to **Nitro** and leave **Output Directory** unset.

| Setting         | Command                                                              |
| --------------- | -------------------------------------------------------------------- |
| Install Command | `npx --yes --package=pnpm@12.31.0 -- pnpm install --frozen-lockfile` |
| Build Command   | `npx --yes --package=bun@1.5.0 -- bun run build`                     |

Vercel installs dependencies with pnpm 12. Bun 1.5.0 runs the build script, which launches Vuesho
with Node.js 24 or later because Vuesho needs Node's `module.registerHooks` API. Nitro detects
Vercel automatically, and `docs/vite.config.ts` targets Bun 1.4.x for the deployed function.
