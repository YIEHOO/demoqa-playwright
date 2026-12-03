import { APIRequestContext, Page } from '@playwright/test';
import { BookStoreApi } from '../api/BookStoreApi';
import { BookStorePage } from '../pages/BookStorePage';
import { BookDetailPage } from '../pages/BookDetailPage';
import { ProfilePage } from '../pages/ProfilePage';
import { getIsbn, getTitles } from '../data/books';
import { getUser, UserType } from '../data/users';

/**
 * Facade - the user's book collection. Setup/cleanup goes through the API (fast, deterministic),
 * user actions go through the UI.
 */
export class CollectionFacade {
  private readonly api: BookStoreApi;
  private readonly bookStorePage: BookStorePage;
  private readonly bookDetailPage: BookDetailPage;
  private readonly profilePage: ProfilePage;

  constructor(page: Page, request: APIRequestContext) {
    this.api = new BookStoreApi(request);
    this.bookStorePage = new BookStorePage(page);
    this.bookDetailPage = new BookDetailPage(page);
    this.profilePage = new ProfilePage(page);
  }

  async emptyCollection(type: UserType): Promise<void> {
    await this.api.clearCollection(getUser(type));
  }

  async seedBooks(titles: string[], type: UserType): Promise<void> {
    await this.api.addBooks(getUser(type), titles.map(getIsbn));
  }

  async seedAnyBooks(count: number, type: UserType): Promise<void> {
    await this.seedBooks(getTitles(count), type);
  }

  /** Opens the page that shows the user's collection. */
  async openCollection(): Promise<void> {
    await this.profilePage.open();
  }

  async reloadCollection(): Promise<void> {
    await this.profilePage.reload();
  }

  async openBookFromCollection(title: string): Promise<void> {
    await this.profilePage.openBook(title);
  }

  async goToBookStore(): Promise<void> {
    await this.profilePage.goToBookStore();
  }

  async openBookDetails(title: string): Promise<void> {
    await this.bookStorePage.open();
    await this.bookStorePage.openBook(title);
  }

  async backToBookStore(): Promise<void> {
    await this.bookDetailPage.backToStore();
  }

  async addBook(title: string): Promise<void> {
    await this.openBookDetails(title);
    await this.bookDetailPage.addToCollection();
  }

  /** Starts the deletion from the profile; the confirmation modal is then answered separately. */
  async requestDeletion(title: string): Promise<void> {
    await this.profilePage.deleteBook(title);
  }

  async requestDeleteAll(): Promise<void> {
    await this.profilePage.deleteAllBooks();
  }

  async confirmDeletion(): Promise<void> {
    await this.profilePage.modal.confirm();
  }

  async cancelDeletion(): Promise<void> {
    await this.profilePage.modal.cancel();
  }
}
