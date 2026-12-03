import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Rows of the detail card; the value is the id prefix of the row wrapper (`#<prefix>-wrapper`). */
export type BookField = 'ISBN' | 'title' | 'subtitle' | 'author' | 'publisher' | 'pages' | 'description' | 'website';

/** POM - book detail, rendered on /books?search=<ISBN>. */
export class BookDetailPage extends BasePage {
  protected readonly path = '/books';

  readonly title: Locator;
  readonly addToCollectionButton: Locator;
  readonly backToStoreButton: Locator;

  constructor(page: Page) {
    super(page);
    // #userName-value is repeated on this page -> scoped to its wrapper
    this.title = this.fieldValue('title');
    // #addNewRecordButton is used by both 'Back To Book Store' and 'Add To Your Collection' (logged in) -> not unique, located by button text
    this.addToCollectionButton = page.locator(`xpath=//button[normalize-space()='Add To Your Collection']`);
    this.backToStoreButton = page.locator(`xpath=//button[normalize-space()='Back To Book Store']`);
  }

  /** Value label of a detail row, scoped to the row wrapper (the label id repeats on the page). */
  fieldValue(field: BookField): Locator {
    return this.page.locator(`xpath=//div[@id='${field}-wrapper']//label[@id='userName-value']`);
  }

  /** URL of the detail page of a book; lets steps assert on it without knowing the route. */
  urlForIsbn(isbn: string): RegExp {
    return new RegExp(`${this.path}\\?search=${isbn}$`);
  }

  async addToCollection(): Promise<void> {
    await this.addToCollectionButton.click();
  }

  async backToStore(): Promise<void> {
    await this.backToStoreButton.click();
  }
}
