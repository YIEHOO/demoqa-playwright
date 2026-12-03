import { Page } from '@playwright/test';

/** COM - native browser alerts raised by demoqa (add / delete confirmations). Accepts them and records the text. */
export class BrowserDialogComponent {
  readonly messages: string[] = [];

  constructor(page: Page) {
    page.on('dialog', async (dialog) => {
      this.messages.push(dialog.message());
      await dialog.accept();
    });
  }
}
