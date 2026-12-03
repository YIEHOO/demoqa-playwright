# demoqa Book Store — Playwright BDD framework

Target app: https://demoqa.com/books
Stack: Playwright + TypeScript + playwright-bdd (Gherkin). Standards: `docs/coding-standards.md` (mandatory).

## Agent team (`.claude/agents/`)
| Agent | Role | Produces |
|---|---|---|
| `test-analyzer` | Explores the site, ranks the top 5 critical features | `docs/test-analysis.md` |
| `scripter` | Automates the scenarios | `features/`, `src/` |
| `architect` | Reviews code against the standards (read-only) | Review verdict + findings |
| `runner` | Runs the suite, fixes test-side failures until green | Run report |

## Default workflow
When asked to "automate", "build the suite" or similar, orchestrate the agents in this order:
1. **test-analyzer** → if `docs/test-analysis.md` does not exist yet.
2. **scripter** → one critical feature at a time.
3. **architect** → review what the scripter produced. If `CHANGES REQUIRED`, send the findings back to **scripter**, then re-review. Loop until `APPROVED`.
4. **runner** → execute and stabilise. If the runner changed code, run **architect** again on those files.
5. Move to the next feature.

Summarise each step's outcome to the user in 2–3 lines; don't paste whole reports.

## Commands
- `npm test` — generate BDD specs + run everything
- `npm run test:critical` — only `@critical` scenarios
- `npm run bddgen` — regenerate specs from `.feature` files
- `npm run report` — open the HTML report
- `npx tsc --noEmit` — type check

## Notes
- Credentials come from `.env` (copy `.env.example`). Create the demoqa account once at https://demoqa.com/register.
- `.features-gen/` is generated — never edit it.
- Ads on demoqa are blocked by an auto fixture in `src/fixtures/fixtures.ts`.
