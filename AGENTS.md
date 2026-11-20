# Notes for coding agents

Read `docs/SPEC.md` before changing behaviour. It is the source of truth for the design.

## Comments

Don't add unnecessary comments. Code should explain itself through names and structure.

- Don't restate what the code does (`// increment counter`, `// return the result`).
- Don't narrate changes (`// added for X`, `// new`, `// fixed bug`). That belongs in the commit message.
- Don't leave commented-out code.
- Do comment *why* when the reason isn't visible in the code: a constraint, a workaround, a non-obvious invariant, or a pointer to a spec section (`spec §3.3`).
- Keep `TODO(Mn)` markers only for work scheduled in a named milestone.

## Commits

- Make small, incremental commits, each leaving the repo building and its tests passing.
- One logical change per commit.
- Use [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): subject`, lowercase imperative subject, no trailing period. Add a body only when the why isn't obvious.
  - Types: `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`.
  - Scopes: `web`, `worker`, `applybot`, `crawler`, `db`, `schema`, `matching`, `llm`, `storage`, `infra`. Omit the scope for changes across several.
  - Breaking changes: `feat(db)!: ...` plus a `BREAKING CHANGE:` footer.
- Run `pnpm lint && pnpm typecheck && pnpm test` before committing. Run `pnpm codegen:check` if you touched the schema.

## Secrets

- Never commit `.env` or any real credential. Only `.env.example` is tracked, and it holds local placeholders.
- New settings go in `.env.example` with a placeholder value, and in the deploy environment (Dokploy) for real values.
- Never log secrets, tokens, CV contents or other personal data.
- CI runs gitleaks on every push; a finding fails the build.

## Conventions

- Enum values live only in `packages/schema/src/enums.ts`. The database constraints and the Go contract tests derive from it.
- Database changes: edit `packages/db/src/schema`, then `pnpm codegen`, and commit the generated files.
- Every column has one owner (spec §3.3). The crawler never writes worker-owned columns and vice versa.
- Don't add dependencies, abstractions or features the current milestone doesn't need.
