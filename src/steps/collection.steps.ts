import { expect } from '@playwright/test';
import { Given, When, Then } from '../fixtures/fixtures';

Given('my collection is empty', async ({ collection, auth }) => {
  await collection.emptyCollection(auth.currentUserType);
});

Given('I have {string} in my collection', async ({ collection, auth }, title: string) => {
  await collection.seedBooks([title], auth.currentUserType);
});

Given('I have {int} books in my collection', async ({ collection, auth }, count: number) => {
  await collection.seedAnyBooks(count, auth.currentUserType);
});

When('I add the book {string} to my collection', async ({ collection }, title: string) => {
  await collection.addBook(title);
});

// Precondition wording of the same action (shared implementation, no duplicated logic)
Given('I have added the book {string} from the store', async ({ collection }, title: string) => {
  await collection.addBook(title);
});

When('I open the details of {string}', async ({ collection }, title: string) => {
  await collection.openBookDetails(title);
});

When('I delete the book {string} from my profile', async ({ collection }, title: string) => {
  await collection.requestDeletion(title);
});

When('I delete all my books', async ({ collection }) => {
  await collection.requestDeleteAll();
});

When('I confirm the deletion', async ({ collection }) => {
  await collection.confirmDeletion();
});

When('I cancel the deletion', async ({ collection }) => {
  await collection.cancelDeletion();
});

Then('I should be notified {string}', async ({ dialogs }, message: string) => {
  await expect.poll(() => dialogs.messages).toContain(message);
});

// Asserts on the already-open profile (no navigation).
Then('my profile should list {string}', async ({ profilePage }, title: string) => {
  await expect(profilePage.booksTable.bookLink(title)).toBeVisible();
});

// Self-navigating check: use when the scenario is not already on the profile.
Then('my collection should contain {string}', async ({ collection, profilePage }, title: string) => {
  await collection.openCollection();
  await expect(profilePage.booksTable.bookLink(title)).toBeVisible();
});

Then('my collection should contain {string} only once', async ({ collection, profilePage }, title: string) => {
  await collection.openCollection();
  await expect(profilePage.booksTable.bookLink(title)).toHaveCount(1);
});

Then('my profile should not list {string}', async ({ profilePage }, title: string) => {
  await expect(profilePage.booksTable.bookLink(title)).toHaveCount(0);
});

Then('my collection should be empty', async ({ profilePage }) => {
  await expect(profilePage.booksTable.rows).toHaveCount(0);
});

Then('I should see the book title {string}', async ({ bookDetailPage }, title: string) => {
  await expect(bookDetailPage.title).toHaveText(title);
});

Then('I should not see an option to add it to my collection', async ({ bookDetailPage }) => {
  await expect(bookDetailPage.addToCollectionButton).toHaveCount(0);
});
