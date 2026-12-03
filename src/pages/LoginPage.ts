import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { User } from '../data/users';

/** POM — https://demoqa.com/login */
export class LoginPage extends BasePage {
  protected readonly path = '/login';

  /** Bootstrap validation class added to a field that failed validation. */
  readonly invalidFieldClass = /is-invalid/;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly newUserButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    // Unique ids → id locators (rule 4.1)
    this.usernameInput = page.locator('#userName');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#login');
    this.newUserButton = page.locator('#newUser');
    this.errorMessage = page.locator('#name');
  }

  async login(user: User): Promise<void> {
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }
}
