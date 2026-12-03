import { Locator, Page } from '@playwright/test';

/** COM - small confirmation modal (delete book / delete all books). */
export class ModalComponent {
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    this.confirmButton = page.locator('#closeSmallModal-ok');
    this.cancelButton = page.locator('#closeSmallModal-cancel');
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
