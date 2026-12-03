import { expect } from '@playwright/test';
import { Given, When, Then } from '../fixtures/fixtures';

Given('I am on the book store page', async ({ bookStorePage }) => {
  await bookStorePage.open();
});

Given('I have searched for {string}', async ({ bookStorePage }, term: string) => {
  await bookStorePage.search(term);
});

When('I search for {string}', async ({ bookStorePage }, term: string) => {
  await bookStorePage.search(term);
});

When('I clear the search', async ({ bookStorePage }) => {
  await bookStorePage.clearSearch();
});

Then('I should be on the book store page', async ({ page, bookStorePage }) => {
  await expect(page).toHaveURL(bookStorePage.urlPattern);
  await expect(bookStorePage.searchBox).toBeVisible();
});

Then('I should see {int} books in the table', async ({ bookStorePage }, count: number) => {
  await expect(bookStorePage.booksTable.rows).toHaveCount(count);
});

Then('each book should show a title, an author and a publisher', async ({ bookStorePage }) => {
  // Guard against a vacuous pass on an empty table
  await expect(bookStorePage.booksTable.rows).not.toHaveCount(0);
  await expect(bookStorePage.booksTable.incompleteRows).toHaveCount(0);
});

Then('the table should only list books matching {string}', async ({ bookStorePage }, term: string) => {
  await expect(bookStorePage.booksTable.rowsNotMatching(term)).toHaveCount(0);
});

Then('I should see the book {string} in the table', async ({ bookStorePage }, title: string) => {
  await expect(bookStorePage.booksTable.bookLink(title)).toBeVisible();
});

Then('the page should show {string}', async ({ bookStorePage }, text: string) => {
  await expect(bookStorePage.pageInfo).toHaveText(text);
});
