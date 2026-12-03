import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BooksTableComponent } from '../components/BooksTableComponent';
import { ModalComponent } from '../components/ModalComponent';

/** POM - https://demoqa.com/profile */
export class ProfilePage extends BasePage {
  protected readonly path = '/profile';

  readonly booksTable: BooksTableComponent;
  readonly modal: ModalComponent;
  readonly loggedUsername: Locator;
  readonly logoutButton: Locator;
  readonly deleteAllBooksButton: Locator;
  readonly notLoggedInMessage: Locator;
  readonly goToBookStoreButton: Locator;

  constructor(page: Page) {
    super(page);
    this.booksTable = new BooksTableComponent(page);
    this.modal = new ModalComponent(page);
    this.loggedUsername = page.locator('#userName-value');
    // id "submit" is reused by several buttons on demoqa -> not unique -> relative XPath (rule 4.2)
    // Verified live: the button text is "Logout" (not "Log out")
    this.logoutButton = page.locator(`xpath=//button[normalize-space()='Logout']`);
    // The button is rendered twice (a responsive copy is hidden) -> keep the visible one
    this.deleteAllBooksButton = page
      .locator(`xpath=//button[normalize-space()='Delete All Books']`)
      .filter({ visible: true });
    this.notLoggedInMessage = page.locator('#notLoggin-wrapper');
    // [U] id not verified live (needs the .env account); fall back to the text XPath if it is not unique
    this.goToBookStoreButton = page.locator('#gotoStore');
  }

  async open(): Promise<void> {
    await this.withCollectionLoaded(() => super.open());
  }

  async reload(): Promise<void> {
    await this.withCollectionLoaded(() => super.reload());
  }

  /**
   * The profile renders an empty book list first and only then fetches the user's books, so an
   * "empty" check could pass before the data arrives. For a logged-in user (session cookie present)
   * wait for that fetch; anonymous users make no fetch, so nothing is awaited for them.
   */
  private async withCollectionLoaded(nav: () => Promise<unknown>): Promise<void> {
    const cookies = await this.page.context().cookies();
    if (!cookies.some((cookie) => cookie.name === 'userID')) {
      await nav();
      return;
    }
    // Only the page's own XHR counts: not a navigation request and issued by the main frame, so a request
    // left over from the previous page cannot end the wait early. The timeout error carries no cookie data.
    const loaded = this.page.waitForResponse(
      (response) =>
        response.url().includes('/Account/v1/User/') &&
        response.request().method() === 'GET' &&
        !response.request().isNavigationRequest() &&
        response.frame() === this.page.mainFrame(),
      { timeout: 15_000 },
    );
    try {
      await nav();
    } catch (error) {
      loaded.catch(() => undefined); // avoid an unhandled rejection when navigation itself failed
      throw error;
    }
    const response = await loaded;
    // Headers arrive before the body; the table is rendered only once the JSON is fully received
    await response.finished();
  }

  async goToBookStore(): Promise<void> {
    await this.goToBookStoreButton.click();
  }

  async openBook(title: string): Promise<void> {
    await this.booksTable.bookLink(title).click();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  async deleteBook(title: string): Promise<void> {
    await this.booksTable.deleteIcon(title).click();
  }

  async deleteAllBooks(): Promise<void> {
    // Wait for the collection to be rendered: the late data load re-renders the page and would close the modal
    // first(): wait for "at least one book row"; `rows` is already specific, so this is not hiding ambiguity
    await this.booksTable.rows.first().waitFor({ state: 'visible' });
    await this.deleteAllBooksButton.click();
  }
}
