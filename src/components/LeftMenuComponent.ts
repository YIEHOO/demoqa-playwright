import { Locator, Page } from '@playwright/test';

/** COM — left navigation menu shared by every Book Store page. */
export class LeftMenuComponent {
  constructor(private readonly page: Page) {}

  /** Relative XPath anchored on the visible menu label (menu items have no ids). */
  item(label: string): Locator {
    return this.page.locator(`xpath=//li[.//span[normalize-space()='${label}']]`);
  }

  async goTo(label: 'Login' | 'Book Store' | 'Profile' | 'Book Store API'): Promise<void> {
    await this.item(label).click();
  }
}
