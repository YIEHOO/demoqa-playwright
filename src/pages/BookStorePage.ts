import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { BooksTableComponent } from '../components/BooksTableComponent';

/** POM - https://demoqa.com/books */
export class BookStorePage extends BasePage {
  protected readonly path = '/books';
  readonly booksTable: BooksTableComponent;
  readonly searchBox: Locator;
  /** "Page 1 of N" label; the span has no id, so it is anchored on the Previous button. */
  readonly pageInfo: Locator;

  constructor(page: Page) {
    super(page);
    this.booksTable = new BooksTableComponent(page);
    this.searchBox = page.locator('#searchBox');
    this.pageInfo = page.locator(`xpath=//button[normalize-space()='Previous']/following-sibling::span[starts-with(normalize-space(),'Page')]`);
  }

  async openBook(title: string): Promise<void> {
    await this.booksTable.bookLink(title).click();
  }

  async search(term: string): Promise<void> {
    // fill() auto-waits for the search box, which only renders after the catalogue has loaded,
    // so an empty result really comes from the filter and not from an unloaded table.
    await this.searchBox.fill(term);
  }

  async clearSearch(): Promise<void> {
    await this.searchBox.clear();
  }
}
