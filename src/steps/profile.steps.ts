import { expect } from '@playwright/test';
import { When, Then } from '../fixtures/fixtures';

When('I reload the profile page', async ({ collection }) => {
  await collection.reloadCollection();
});

When('I open the book {string} from my profile', async ({ collection }, title: string) => {
  await collection.openBookFromCollection(title);
});

When('I go to the book store from my profile', async ({ collection }) => {
  await collection.goToBookStore();
});

Then(
  'my profile should show {string} by {string} published by {string}',
  async ({ profilePage }, title: string, author: string, publisher: string) => {
    await expect(profilePage.booksTable.bookLink(title)).toBeVisible();
    await expect(profilePage.booksTable.authorOf(title)).toHaveText(author);
    await expect(profilePage.booksTable.publisherOf(title)).toHaveText(publisher);
  },
);
