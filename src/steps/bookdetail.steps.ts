import { expect } from '@playwright/test';
import { Given, When, Then } from '../fixtures/fixtures';
import { getBookDetails, getIsbn } from '../data/books';

// Precondition wording of "I open the details of" (shared implementation)
Given('I have opened the details of {string}', async ({ collection }, title: string) => {
  await collection.openBookDetails(title);
});

When('I go back to the book store', async ({ collection }) => {
  await collection.backToBookStore();
});

Then('the URL should contain the ISBN of {string}', async ({ page, bookDetailPage }, title: string) => {
  await expect(page).toHaveURL(bookDetailPage.urlForIsbn(getIsbn(title)));
});

Then('the book details should match the catalogue for {string}', async ({ bookDetailPage }, title: string) => {
  const expected = getBookDetails(title);
  // Soft assertions: one run reports every wrong field; the test still fails at the end.
  await expect.soft(bookDetailPage.fieldValue('ISBN')).toHaveText(expected.isbn);
  await expect.soft(bookDetailPage.fieldValue('title')).toHaveText(title);
  await expect.soft(bookDetailPage.fieldValue('subtitle')).toHaveText(expected.subTitle);
  await expect.soft(bookDetailPage.fieldValue('author')).toHaveText(expected.author);
  await expect.soft(bookDetailPage.fieldValue('publisher')).toHaveText(expected.publisher);
  await expect.soft(bookDetailPage.fieldValue('pages')).toHaveText(expected.pages);
  await expect.soft(bookDetailPage.fieldValue('website')).toHaveText(expected.website);
});

Then('the book description should not be empty', async ({ bookDetailPage }) => {
  await expect(bookDetailPage.fieldValue('description')).toHaveText(/\S/);
});

Then('I should see an option to add it to my collection', async ({ bookDetailPage }) => {
  await expect(bookDetailPage.addToCollectionButton).toBeVisible();
});
