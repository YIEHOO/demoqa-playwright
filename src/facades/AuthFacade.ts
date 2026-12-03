import { Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProfilePage } from '../pages/ProfilePage';
import { getUser, UserType } from '../data/users';

/**
 * Facade — authentication. Callers ask for a user *type*; they don't know
 * where credentials come from or which pages are involved.
 */
export class AuthFacade {
  private readonly loginPage: LoginPage;
  private readonly profilePage: ProfilePage;

  /** User type of the most recent login; setup helpers (API) act on behalf of the same user. */
  private lastUserType?: UserType;

  constructor(page: Page) {
    this.loginPage = new LoginPage(page);
    this.profilePage = new ProfilePage(page);
  }

  get currentUserType(): UserType {
    if (!this.lastUserType) throw new Error('No user logged in yet');
    return this.lastUserType;
  }

  async loginAs(type: UserType): Promise<void> {
    this.lastUserType = type;
    await this.loginPage.open();
    await this.loginPage.login(getUser(type));
  }

  /** Logs in and waits until the session is established (the profile is reached), so later navigation can't abort the login. */
  async ensureLoggedInAs(type: UserType): Promise<void> {
    await this.loginAs(type);
    await this.profilePage.waitUntilOpen();
  }

  async openProfile(): Promise<void> {
    await this.profilePage.open();
  }

  async logout(): Promise<void> {
    await this.profilePage.logout();
  }
}
