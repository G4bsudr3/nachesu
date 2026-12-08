# AGENTS.md

- Lazy routes and lazy tabs use `lazyWithReload` from `src/lib/lazyWithReload.ts`, never bare `React.lazy`. Why: a tab left open across a publish must reload once instead of crashing on a missing chunk.
- `mdast-util-gfm-autolink-literal` is pinned through `overrides` in package.json to a version without regex lookbehind. Why: Safari before iOS 16.4 fails to parse lookbehind and the whole bundle dies. Check the built bundle for `(?<=` / `(?<!` before lifting the pin or adding a markdown dependency.
- `/dossie/:userId` is a public route; access is decided only by `get_public_dossier`, which returns null unless the student's `mini_dossie.publico` is true or the caller owns it. `get_public_dossier_unchecked` stays service-role only. Why: dossiers belong to minors and are private by default.
