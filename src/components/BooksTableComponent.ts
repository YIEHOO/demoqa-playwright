import { Locator, Page } from '@playwright/test';

/** Quotes a value for XPath, supporting apostrophes ("You Don't Know JS") and mixed quotes via concat(). */
function literal(value: string): string {
  if (!value.includes("'")) return `'${value}'`;
  if (!value.includes('"')) return `"${value}"`;
  return `concat(${value.split("'").map((part) => `'${part}'`).join(`,"'",`)})`;
}

/** COM - books table shared by /books and /profile. */
export class BooksTableComponent {
  /** Book rows only: the table pads itself with empty placeholder rows that must not be counted. */
  readonly rows: Locator;

  constructor(private readonly page: Page) {
    this.rows = page.locator(`xpath=//tbody//tr[.//a[@href]]`);
  }

  /** Title link. Ids such as "see-book-Git Pocket Guide" are unique but need the attribute form. */
  bookLink(title: string): Locator {
    return this.page.locator(`[id="see-book-${title}"]`);
  }

  row(title: string): Locator {
    return this.page.locator(`xpath=//tr[.//a[normalize-space()=${literal(title)}]]`);
  }

  /** Cell of a row under the column whose header text is `column` (cells carry no id/attribute). */
  private cell(column: string): string {
    return `td[count(ancestor::table//th[normalize-space()='${column}']/preceding-sibling::th)+1]`;
  }

  authorOf(title: string): Locator {
    return this.row(title).locator(`xpath=.//${this.cell('Author')}`);
  }

  publisherOf(title: string): Locator {
    return this.row(title).locator(`xpath=.//${this.cell('Publisher')}`);
  }

  /** Book rows lacking a title, author or publisher; columns are resolved from the header labels. */
  get incompleteRows(): Locator {
    return this.page.locator(
      `xpath=//tbody//tr[.//a[@href]][not(normalize-space(.//a)) or not(normalize-space(${this.cell('Author')})) or not(normalize-space(${this.cell('Publisher')}))]`,
    );
  }

  /** Book rows whose text (title, author, publisher) does not contain the term, case-insensitively. */
  rowsNotMatching(term: string): Locator {
    const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lower = 'abcdefghijklmnopqrstuvwxyz';
    return this.page.locator(
      `xpath=//tbody//tr[.//a[@href]][not(contains(translate(normalize-space(.),'${upper}','${lower}'),${literal(term.toLowerCase())}))]`,
    );
  }

  deleteIcon(title: string): Locator {
    return this.row(title).locator(`xpath=.//span[@title='Delete']`);
  }
}
