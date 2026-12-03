# Coding Standards — demoqa Playwright Framework

This file is the **single source of truth** for how test code is written in this repo.
The Architect agent enforces it, the Scripter and Runner agents must follow it.
Rules marked **[BLOCKER]** fail a review outright.

---

## Project layout

```
features/                 # Gherkin .feature files (one per business feature)
src/
  pages/                  # POM  — one class per page/screen, extends BasePage
  components/             # COM  — reusable UI blocks (header, left menu, table, modal)
  facades/                # Facade — multi-step business flows (auth, collection…)
  steps/                  # Step definitions (Given/When/Then), one file per domain
  fixtures/fixtures.ts    # Playwright fixtures + createBdd() export
  data/                   # Test data, user typologies, env-driven credentials
  api/                    # API clients for setup/cleanup, called only from facades
docs/
  test-analysis.md        # Output of the Test Analyzer
  coding-standards.md     # This file
```

---

## 1. POM — Page Object Model

- **[BLOCKER]** Every locator lives in `src/pages/` or `src/components/`. No selector string,
  `page.locator()`, `page.click()` or `page.fill()` anywhere in `steps/` or `facades/`.
- One class per page, named `<Name>Page`, extending `BasePage`.
- Locators are declared once as `readonly` properties, initialised in the constructor.
- Methods express **user intent** (`login(user)`, `searchBook(title)`), not mechanics (`clickButton3()`).
- Page objects **do not assert** business outcomes. They expose locators/getters; assertions belong in `Then` steps.
- Pages compose components (`this.header = new HeaderComponent(page)`), never duplicate their locators.

## 2. COM — Component Object Model

- Any UI block that appears on **more than one page** (header/banner, left navigation menu,
  books table, modal dialog, pagination, footer) is a component in `src/components/`, named `<Name>Component`.
- **[BLOCKER]** A component's locators are never re-declared inside a page object.
- Components are scoped to a root locator when possible (`this.root.locator(...)`) so they stay valid
  if the same component appears twice.

## 3. Facade Pattern

- Any business flow that spans **several pages or several steps** is wrapped in a facade in `src/facades/`.
- The caller must not need to know the variant behind the flow:
  - `AuthFacade.loginAs(userType)` — works the same for a valid user, an invalid user, a freshly registered user,
    via UI or via API session injection.
  - `CollectionFacade.addBook(title)` — independent of how the book is reached (search, direct URL, list).
- Facades orchestrate page objects/components and API calls. **[BLOCKER]** They contain no locators.
- Step definitions call a facade whenever a facade exists for that flow.

## 4. Locator strategy (strict priority order)

1. **ID first — 100% of the time when a unique id exists.** Use `#id` (or `[id="..."]` if the id contains special characters).
   - Check uniqueness before using it: demoqa reuses some ids (e.g. several `#submit` buttons).
     A duplicated id is **not** a valid id locator → fall back to rule 2.
2. **Relative XPath**, short and anchored on something stable (id of a nearby container, visible text, a stable attribute):
   - ✅ `//button[normalize-space()='Log out']`
   - ✅ `//div[@id='books-wrapper']//a[normalize-space()='Git Pocket Guide']`
   - ✅ `//label[@id='userName-label']/following::input[1]`
3. **Forbidden [BLOCKER]:**
   - Absolute XPath: anything starting with `/html` or a single `/` followed by a chain (`/div/div[2]/...`).
   - Positional-only chains: `(//div)[7]`, `div[3]/div[2]/span`.
   - Auto-generated / styling classes (`.css-1x2y3z`, `.col-md-6`, `.rt-tr-group:nth-child(4)`).
   - `nth()`, `first()`, `last()` used to hide an ambiguous locator.
- Prefer one locator per element; a locator longer than ~80 characters is a smell — anchor closer to the target.

## 5. BDD — Gherkin

- **[BLOCKER]** Every test is a scenario in a `.feature` file under `features/`. No hand-written `test()` blocks in `src/`.
- One `Feature` per business feature identified by the Test Analyzer; tag with priority (`@critical`, `@smoke`, `@regression`)
  and feature (`@login`, `@bookstore`…).
- Scenarios follow **Given / When / Then**, one action or assertion per step. Use `And`/`But` for continuation, never chain
  two actions in one step ("When I log in and add a book" ✗).
- Steps are written in business language, no UI mechanics: ✅ `When I log in as a "valid" user` — ✗ `When I click the #login button`.
- Shared preconditions go in `Background`. Data variations use `Scenario Outline` + `Examples`.
- Step definitions are reusable, parameterised (`{string}`, `{int}`), grouped by domain in `src/steps/<domain>.steps.ts`.
- Each scenario is independent: it creates its own state and never relies on execution order.

## 6. General

- TypeScript strict mode. No `any` without a comment explaining why.
- **[BLOCKER]** No `page.waitForTimeout()` / hard sleeps. Rely on Playwright auto-waiting and web-first assertions (`expect(locator).toBeVisible()`).
- **[BLOCKER]** No credentials or secrets in code — read from `process.env` via `src/data/`.
- No `test.only`, no `.skip` without a linked reason comment.

---

## Review output format (used by the Architect)

```
## Architecture review — <scope>
Verdict: APPROVED | CHANGES REQUIRED

| # | Severity | Rule | File:line | Problem | Fix |
|---|----------|------|-----------|---------|-----|
```
