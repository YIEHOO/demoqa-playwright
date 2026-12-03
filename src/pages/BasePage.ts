import { Page } from '@playwright/test';
import { LeftMenuComponent } from '../components/LeftMenuComponent';

/** Common base for every page object. Shared components are composed here (COM). */
export abstract class BasePage {
  protected abstract readonly path: string;
  readonly leftMenu: LeftMenuComponent;

  constructor(protected readonly page: Page) {
    this.leftMenu = new LeftMenuComponent(page);
  }

  /** Matches this page's URL; lets steps assert on the route without knowing the path. */
  get urlPattern(): RegExp {
    return new RegExp(`${this.path}$`);
  }

  async open(): Promise<void> {
    await this.page.goto(this.path);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  /** Waits until the browser is on this page's route. */
  async waitUntilOpen(): Promise<void> {
    await this.page.waitForURL(`**${this.path}`);
  }
}
