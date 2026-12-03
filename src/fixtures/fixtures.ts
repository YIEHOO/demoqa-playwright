import { test as base, createBdd } from 'playwright-bdd';
import { LoginPage } from '../pages/LoginPage';
import { ProfilePage } from '../pages/ProfilePage';
import { BookStorePage } from '../pages/BookStorePage';
import { BookDetailPage } from '../pages/BookDetailPage';
import { AuthFacade } from '../facades/AuthFacade';
import { CollectionFacade } from '../facades/CollectionFacade';
import { BrowserDialogComponent } from '../components/BrowserDialogComponent';

type Fixtures = {
  blockAds: void;
  loginPage: LoginPage;
  profilePage: ProfilePage;
  bookStorePage: BookStorePage;
  bookDetailPage: BookDetailPage;
  auth: AuthFacade;
  collection: CollectionFacade;
  dialogs: BrowserDialogComponent;
};

/** demoqa serves heavy ads that slow pages down and overlay buttons. */
const AD_HOSTS = /googlesyndication|doubleclick|adservice|googletagservices|amazon-adsystem|adsbygoogle|pagead/;

export const test = base.extend<Fixtures>({
  blockAds: [
    async ({ context }, use) => {
      await context.route(AD_HOSTS, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  bookStorePage: async ({ page }, use) => use(new BookStorePage(page)),
  bookDetailPage: async ({ page }, use) => use(new BookDetailPage(page)),
  auth: async ({ page }, use) => use(new AuthFacade(page)),
  collection: async ({ page, request }, use) => use(new CollectionFacade(page, request)),
  // Auto: native alerts must always be accepted and recorded
  dialogs: [async ({ page }, use) => use(new BrowserDialogComponent(page)), { auto: true }],
});

export const { Given, When, Then } = createBdd(test);
