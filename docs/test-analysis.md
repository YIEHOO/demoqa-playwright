# Test analysis - demoqa Book Store (https://demoqa.com/books)

Date: 2026-11-25. Method: live exploration with Playwright MCP (rendered DOM, ids counted for uniqueness).

**Verification legend**
- [V] verified live in the browser.
- [U] NOT verified live. Authenticated pages (Profile with books, Add to collection, Logout) could not be explored.
  - Registration is protected by reCAPTCHA.
  - Creating an account through the API from the browser session was blocked by the permission system.
  - Treat every [U] locator as "to confirm by the Scripter on first run", using the existing `.env` account.

## 1. Feature map

1. Books list at `/books`: table of 8 books with Image, Title, Author, Publisher columns. [V]
2. Column sorting by clicking the Title, Author and Publisher headers. Not tested. [V present]
3. Search box `#searchBox`, a live client-side filter on title/author/publisher. [V]
4. Pagination (Previous / Next / "Page 1 of 1"). With 8 books everything fits on one page. [V]
5. Book detail at `/books?search=<ISBN>` (the list links use `search`, not `book`; `?book=` just shows the full list). [V]
   - Fields: ISBN, Title, Sub Title, Author, Publisher, Total Pages, Description, Website.
   - "Back To Book Store" button.
   - For an anonymous user there is no "Add to your collection" button.
6. Login at `/login`: `#userName`, `#password`, `#login`, `#newUser`. [V]
   - Invalid credentials show "Invalid username or password!" in `#output` / `#name`. [V]
7. Register at `/register`: first name, last name, username, password, reCAPTCHA, `#register`, `#gotologin`. [V]
8. Profile at `/profile`. [V anonymous]
   - Anonymous users see "Currently you are not logged into the Book Store application..." with links to /login and /register.
   - Authenticated: user name, collection table, delete one book, Delete All Books, Delete Account, Log out, Go To Book Store. [U]
9. Add a book to the collection from the book detail page (login required). [U]
10. Remove a book from the collection (trash icon + confirmation modal). [U]
11. Delete All Books and Delete Account (modals). [U]
12. Logout. [U]
13. Left menu "Book Store Application": Login, Book Store, Profile, Book Store API. [V]
14. Book Store API at `/swagger`. [V]
    - The Swagger UI did not render any operations in the headless session (3 console errors).
    - The REST endpoint `GET /BookStore/v1/Books` returns 200 with 8 books. [V]
    - Known endpoints (standard demoqa): `POST /Account/v1/User`, `POST /Account/v1/GenerateToken`, `POST /Account/v1/Login`, `GET /Account/v1/User/{id}`, `POST/DELETE /BookStore/v1/Books`, `PUT /BookStore/v1/Books/{isbn}`. [U]
15. Ads (third-party iframes) and the Elements/Forms/Widgets menus: out of scope.

## 2. Scoring table (1-5 each; Criticality = sum)

| # | Candidate feature | Business impact | Usage frequency | Technical risk | Dependency | Total |
|---|---|---|---|---|---|---|
| 1 | Authentication (login / logout / session) | 5 | 5 | 5 | 5 | **20** |
| 2 | Collection management (add / remove / delete all) | 5 | 4 | 5 | 4 | **18** |
| 3 | Browse books list | 5 | 5 | 2 | 5 | **17** |
| 4 | Profile (user collection view, access control) | 4 | 4 | 4 | 4 | **16** |
| 5 | Book detail | 4 | 4 | 3 | 4 | **15** |
| 6 | Search / filter | 3 | 4 | 3 | 2 | 12 |
| 7 | Registration | 4 | 2 | 4 | 3 | 13 |
| 8 | Delete account | 2 | 1 | 4 | 1 | 8 |
| 9 | Sorting | 1 | 2 | 2 | 1 | 6 |
| 10 | Pagination (not exercisable with 8 books) | 1 | 1 | 2 | 1 | 5 |
| 11 | Book Store API (test setup only) | 3 | 1 | 3 | 3 | 10 |

Tie-break note: Registration (13) and Search (12) just miss the top 5.
- Registration is blocked by reCAPTCHA, so it is not automatable and the account is created once by hand.
- Search is covered as a secondary scenario inside Feature 3.

## 3. Top 5 critical features

### Feature 1 - Authentication (login / logout / session) - score 20

**Why critical.** Every personalised capability (profile, collection) is gated behind it. It carries the highest state/auth risk (token in cookies/localStorage). A failure blocks the whole application for registered users, and all other suites depend on it.

**Pages and components.**
- Pages: `LoginPage`, `ProfilePage` (as the post-login landing), `BookStorePage` (login button state).
- Components: `LeftMenuComponent`, `HeaderComponent`, `AdsBlocker` (fixture, not a COM).

**Facade.** `AuthFacade`:
- `loginAs(userType)` where userType is `valid`, `invalid`, `emptyCredentials`. Optionally a UI or API session injection.
- `logout()`.
- `isLoggedIn()`, which asks the Profile page.

**Gherkin.**
```gherkin
@critical @login
Feature: Authentication

  Background:
    Given I am on the login page

  Scenario: Valid user logs in and reaches the profile
    When I log in as a "valid" user
    Then I should be on the profile page
    And I should see my username displayed

  Scenario: Invalid credentials are rejected
    When I log in as an "invalid" user
    Then I should see the login error "Invalid username or password!"
    And I should remain on the login page

  Scenario: Empty credentials are rejected
    When I submit the login form without credentials
    Then the username and password fields should be flagged as invalid

  Scenario: Logged-in user can log out
    Given I am logged in as a "valid" user
    When I log out
    Then I should be on the login page
    And the profile page should ask me to log in

  Scenario: Anonymous user cannot access the profile
    When I open the profile page without being logged in
    Then I should see the message "Currently you are not logged into the Book Store application"
```

**Key elements.**

| Element | Locator | Unique? |
|---|---|---|
| Username | `#userName` | yes on /login [V] |
| Password | `#password` | yes [V] |
| Login button | `#login` | yes on /login [V] |
| New User button | `#newUser` | yes [V] |
| Error message | `#name` (inside `#output`) | yes [V] |
| Not-logged-in text (profile) | `#notLoggin-wrapper` | yes [V] |
| Login link in that text | `//div[@id='notLoggin-wrapper']//a[@href='/login']` | n/a [V] |
| Log out button (profile) | `//button[normalize-space()='Log out']` | `#submit` is reused on /profile, so do NOT use it [U] |
| Username shown after login | `#userName-value` | /profile only [U] |

Note: `#userName` and `#login` exist on /login, but on `/books` `#login` is also the "Login" button (unique there too). Ids are unique per page, not across pages.

**Test data.**
- Valid: `DEMOQA_USERNAME` / `DEMOQA_PASSWORD` from `.env`.
- Invalid: random username with a wrong password (e.g. `nouser_qa` / `Wrong@123`; verified to give the error).
- Empty: no values.

### Feature 2 - Collection management (add / remove books) - score 18

**Why critical.** It is the core business goal: a registered user builds a personal collection. It has high persistence and async risk (API calls, modals/alerts, per-user server state), and it is the main data-integrity risk.

**Pages and components.**
- Pages: `BookDetailPage`, `ProfilePage`, `BookStorePage`.
- Components: `BooksTableComponent` (shared by /books and /profile), `ModalComponent` (delete confirmation), `AlertHandler` (browser alert on add, handled via `page.on('dialog')` in the fixture or page object).

**Facade.** `CollectionFacade`:
- `addBook(title)`, which works from the list, search or direct URL.
- `removeBook(title)`.
- `clearCollection()`, which can be done via API for fast setup (`DELETE /BookStore/v1/Books?UserId=`).
- `getCollectionTitles()`.

**Gherkin.**
```gherkin
@critical @collection
Feature: Collection management

  Background:
    Given I am logged in as a "valid" user
    And my collection is empty

  Scenario: Add a book to my collection
    When I add the book "Git Pocket Guide" to my collection
    Then I should see a confirmation that the book was added
    And my profile should list "Git Pocket Guide"

  Scenario: Adding the same book twice is refused
    Given I have "Git Pocket Guide" in my collection
    When I add the book "Git Pocket Guide" to my collection
    Then I should see a message that the book is already in my collection
    And my profile should list "Git Pocket Guide" only once

  Scenario: Remove a book from my collection
    Given I have "Speaking JavaScript" in my collection
    When I delete the book "Speaking JavaScript" from my profile
    And I confirm the deletion
    Then my profile should not list "Speaking JavaScript"

  Scenario: Cancelling the deletion keeps the book
    Given I have "Speaking JavaScript" in my collection
    When I delete the book "Speaking JavaScript" from my profile
    And I cancel the deletion
    Then my profile should list "Speaking JavaScript"

  Scenario: Anonymous user cannot add a book
    Given I am not logged in
    When I open the details of "Git Pocket Guide"
    Then I should not see an option to add it to my collection
```

**Key elements.**

| Element | Locator | Unique? |
|---|---|---|
| "Back To Book Store" (detail) | `#addNewRecordButton` | yes [V] |
| "Add To Your Collection" (detail, logged in) | `//button[normalize-space()='Add To Your Collection']` | no id seen [U] |
| Book link in a list | `[id="see-book-Git Pocket Guide"]` (id contains spaces/commas, so use the attribute form) or `//a[normalize-space()='Git Pocket Guide']` | yes [V] |
| Profile delete icon for a book | `//a[normalize-space()='<Title>']/ancestor::div[@role='row']//span[@title='Delete']` | [U] |
| Confirm / Cancel modal | `#closeSmallModal-ok` / `#closeSmallModal-cancel` | [U] |
| Delete All Books | `//button[normalize-space()='Delete All Books']` | `#submit` is reused, so do not use it [U] |
| Profile collection table | `//div[@class='ReactTable']` has no id; anchor on the book link `//a[normalize-space()='<Title>']` | [U] |

**Test data.** Books (title, ISBN):
- Git Pocket Guide, 9781449325862
- Learning JavaScript Design Patterns, 9781449331818
- Designing Evolvable Web APIs with ASP.NET, 9781449337711
- Speaking JavaScript, 9781449365035
- You Don't Know JS, 9781491904244
- Programming JavaScript Applications, 9781491950296
- Eloquent JavaScript, Second Edition, 9781593275846
- Understanding ECMAScript 6, 9781593277574

Use the valid user. Each scenario clears the collection first (via API) and uses its own book to stay independent.

### Feature 3 - Browse the books list (with search) - score 17

**Why critical.** It is the landing page and the entry point to every other flow (detail, add). It is public and used by every visitor. Technically simple, but everything depends on it.

**Pages and components.**
- Pages: `BookStorePage`.
- Components: `BooksTableComponent`, `SearchBoxComponent` (can be a part of the page, but the table is shared with /profile), `PaginationComponent`, `LeftMenuComponent`.

**Facade.** `BookStoreFacade.findBook(title)` (search + locate row). Optional.

**Gherkin.**
```gherkin
@critical @bookstore
Feature: Browse the book store

  Background:
    Given I am on the book store page

  Scenario: The catalogue lists all books
    Then I should see 8 books in the table
    And each book should show a title, an author and a publisher

  Scenario Outline: Search finds books by text
    When I search for "<term>"
    Then the table should only list books matching "<term>"
    Examples:
      | term       |
      | Git        |
      | java       |
      | Silverman  |
      | no starch  |

  Scenario: Search is case insensitive
    When I search for "GIT POCKET"
    Then I should see the book "Git Pocket Guide"

  Scenario: Search without result shows an empty table
    When I search for "zzzxyz"
    Then the table should list no book
    And the page should show "Page 1 of 0"

  Scenario: Clearing the search restores the full catalogue
    Given I searched for "java"
    When I clear the search
    Then I should see 8 books in the table
```

Observed: "java" returns 4 books (Learning JavaScript Design Patterns, Speaking JavaScript, Programming JavaScript Applications, Eloquent JavaScript Second Edition). A no-match search gives an empty table with no "No rows found" text and "Page 1 of 0".

**Key elements.**

| Element | Locator | Unique? |
|---|---|---|
| Search box | `#searchBox` | yes [V] |
| Search wrapper | `#searchBox-wrapper` | yes [V] |
| Login button on /books | `#login` | yes [V] |
| Book link by title | `[id="see-book-<Title>"]` | yes [V] |
| Row by title | `//a[normalize-space()='<Title>']/ancestor::div[@role='row']` | [V] (rows have no id) |
| Table | `//table` is the only table; stable enough | [V] |
| Pagination buttons | `//button[normalize-space()='Next']`, `//button[normalize-space()='Previous']` | [V] |
| "Page x of y" text | `//span[contains(.,'Page')]` is fragile; prefer asserting via the pagination block | [V] |
| Left menu items | `//li//span[normalize-space()='Book Store']`; `#item-0..#item-8` are NOT unique (reused across the menu groups, up to 6 occurrences) | [V] |

**Test data.** Full catalogue of 8 books (see Feature 2), no login required.

### Feature 4 - Profile (user's collection view and access control) - score 16

**Why critical.** It is the only place a user can see and trust the state of their collection and session. It is the assertion point for features 1 and 2, and the one that proves persistence across reloads.

**Pages and components.**
- Pages: `ProfilePage`.
- Components: `BooksTableComponent`, `ModalComponent`, `LeftMenuComponent`, `HeaderComponent`.

**Facade.** Reuses `AuthFacade` and `CollectionFacade`. No new facade.

**Gherkin.**
```gherkin
@critical @profile
Feature: User profile

  Scenario: Profile shows the logged-in user and an empty collection
    Given I am logged in as a "valid" user
    And my collection is empty
    When I open the profile page
    Then I should see my username
    And my collection should be empty

  Scenario: Collection persists after a page reload
    Given I am logged in as a "valid" user
    And I have "You Don't Know JS" in my collection
    When I reload the profile page
    Then my profile should list "You Don't Know JS"

  Scenario: Delete all books empties the collection
    Given I am logged in as a "valid" user
    And I have 2 books in my collection
    When I delete all my books
    And I confirm the deletion
    Then my collection should be empty

  Scenario: Go to the store from the profile
    Given I am logged in as a "valid" user
    When I go to the book store from my profile
    Then I should be on the book store page
```

**Key elements.**

| Element | Locator | Unique? |
|---|---|---|
| Username value | `#userName-value` | /profile only [U]. Warning: on a book detail page this id is reused 8 times [V] |
| Not-logged-in message | `#notLoggin-wrapper` | yes [V] |
| Log out | `//button[normalize-space()='Log out']` | [U] |
| Go To Book Store | `//button[normalize-space()='Go To Book Store']` | [U] |
| Delete All Books | `//button[normalize-space()='Delete All Books']` | [U] |
| Delete Account | `//button[normalize-space()='Delete Account']` | [U] (do not automate against the shared account) |

**Test data.** Valid user; at least 2 books for the "delete all" scenario.

### Feature 5 - Book detail - score 15

**Why critical.** It is the funnel step between browsing and adding to the collection. It must show correct book data and a correct, state-dependent action (add button only when logged in).

**Pages and components.**
- Pages: `BookDetailPage` (same route `/books?search=<ISBN>`, rendered inside `BookStorePage`).
- Components: `LeftMenuComponent`, `HeaderComponent`.

**Facade.** None needed. `CollectionFacade.addBook` starts here.

**Gherkin.**
```gherkin
@critical @bookdetail
Feature: Book detail

  Scenario Outline: Opening a book shows its details
    Given I am on the book store page
    When I open the details of "<title>"
    Then the URL should contain the ISBN "<isbn>"
    And I should see the book title "<title>"
    And I should see the author "<author>"
    Examples:
      | title                    | isbn          | author               |
      | Git Pocket Guide         | 9781449325862 | Richard E. Silverman |
      | Speaking JavaScript      | 9781449365035 | Axel Rauschmayer     |
      | Understanding ECMAScript 6 | 9781593277574 | Nicholas C. Zakas  |

  Scenario: Back to the store from a book
    Given I am on the details of "Git Pocket Guide"
    When I go back to the book store
    Then I should see 8 books in the table

  Scenario: Unknown ISBN shows no book
    When I open the details page for the ISBN "0000000000000"
    Then no book details should be displayed
```

The last scenario's real behaviour is not verified (the app may show an empty page or an error). Confirm manually before asserting.

**Key elements.**

| Element | Locator | Unique? |
|---|---|---|
| ISBN row | `#ISBN-wrapper` | yes [V] |
| Title row | `#title-wrapper` | yes [V] |
| Sub title row | `#subtitle-wrapper` | yes [V] |
| Author row | `#author-wrapper` | yes [V] |
| Publisher row | `#publisher-wrapper` | yes [V] |
| Pages row | `#pages-wrapper` | yes [V] |
| Description row | `#description-wrapper` | yes [V] |
| Website row | `#website-wrapper` | yes [V] |
| Value of a row | `//div[@id='title-wrapper']//label[@id='userName-value']`. `#userName-value` is repeated 8 times, so scope it to the wrapper. | no [V] |
| Back To Book Store | `#addNewRecordButton` | yes [V] |

**Test data.** Any 3 of the 8 books; field values come from `GET /BookStore/v1/Books` (source of truth).

## 4. Risks and notes

**Flakiness sources**
- Ads: 3+ third-party iframes on every page, including a large banner. The `src/fixtures/fixtures.ts` auto fixture already blocks them. Ads can cover the lower page and intercept clicks, so keep the blocking.
- Ads inflate the accessibility snapshot, so locate elements by id/XPath, not by snapshot refs.
- demoqa API can be slow or return 5xx intermittently. Use web-first assertions and consider a retry in CI (`retries: 1`).
- Add-to-collection raises a native browser `alert`. Register `page.on('dialog')` BEFORE the click.
- Shared state: one account is shared by all tests. Workers must not run collection scenarios in parallel against the same user. Run the collection/profile features serially or with distinct users, and reset the collection (API) in `Background`.

**Locator traps (verified)**
- `#item-0..#item-8` appear up to 6 times each (left menu groups). Not usable.
- `#userName-value` appears 8 times on the book detail page. Scope to a wrapper.
- `#submit` is known to be reused on /profile (Log out, Delete Account, Delete All). [U] Use text-based XPath.
- `#login`, `#userName`, `#password` are unique per page but repeat across pages: always go through the page object of the current page.
- Book link ids contain spaces/commas/apostrophes (`see-book-You Don't Know JS`): use `[id="..."]`, not `#`.

**Preconditions and blockers**
- The test account must exist (`.env`: `DEMOQA_USERNAME`, `DEMOQA_PASSWORD`). Registration cannot be automated because of reCAPTCHA, so no automated Register scenario is proposed. Registration was ranked 13, outside the top 5.
- Authenticated pages ([U]) were not explored by me. Create the account, run `npm run bddgen`, and confirm those locators on first execution. Adjust this document if they differ.
- Swagger UI at `/swagger/` rendered no operations in my headless session (3 console errors). Use direct HTTP calls (`request` fixture) against `https://demoqa.com/Account/v1/*` and `/BookStore/v1/*` for setup: GenerateToken, Login, delete all books, add book.
- Deep link `?book=<ISBN>` from the brief does not open a detail page. The real pattern is `?search=<ISBN>`.
- Pagination cannot be exercised with 8 books (the "rows per page" selector is absent, and Previous/Next are always disabled). Sorting and pagination are out of the top 5.
- Delete Account must never run against the shared account.
