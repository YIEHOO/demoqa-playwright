import { APIRequestContext } from '@playwright/test';
import { User } from '../data/users';

interface Session {
  userId: string;
  token: string;
}

/** API client used only for fast, deterministic setup/cleanup of the user's collection. */
export class BookStoreApi {
  constructor(private readonly request: APIRequestContext) {}

  // NOTE: the login request (password in its body) goes through the test's `request` fixture, so Playwright traces can
  // capture it. A separate request.newContext() is also traced by the test runner, so it would not help; keep trace
  // artifacts private or use trace 'retain-on-failure'/'off'.
  private async login(user: User): Promise<Session> {
    const response = await this.request.post('/Account/v1/Login', {
      data: { userName: user.username, password: user.password },
    });
    // Never include credentials or the token in error messages.
    if (!response.ok()) throw new Error(`API login failed with status ${response.status()}`);
    const { userId, token } = (await response.json()) as Session;
    return { userId, token };
  }

  async clearCollection(user: User): Promise<void> {
    const { userId, token } = await this.login(user);
    const response = await this.request.delete(`/BookStore/v1/Books?UserId=${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status() !== 204) throw new Error(`API clear collection: expected 204, got ${response.status()}`);
  }

  async addBooks(user: User, isbns: string[]): Promise<void> {
    const { userId, token } = await this.login(user);
    const response = await this.request.post('/BookStore/v1/Books', {
      headers: { Authorization: `Bearer ${token}` },
      data: { userId, collectionOfIsbns: isbns.map((isbn) => ({ isbn })) },
    });
    if (response.status() !== 201) throw new Error(`API add books: expected 201, got ${response.status()}`);
  }
}
