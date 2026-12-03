import { expect } from '@playwright/test';
import { Given, When, Then } from '../fixtures/fixtures';
import { getUser, toUserType } from '../data/users';

Given('I am logged in as a {string} user', async ({ auth }, type: string) => {
  await auth.ensureLoggedInAs(toUserType(type));
});

When('I log in as a {string} user', async ({ auth }, type: string) => {
  await auth.loginAs(toUserType(type));
});

When('I submit the login form without credentials', async ({ auth }) => {
  await auth.loginAs('emptyCredentials');
});

When('I log out', async ({ auth }) => {
  await auth.logout();
});

When('I open the profile page', async ({ auth }) => {
  await auth.openProfile();
});

Then('I should be on the profile page', async ({ page, profilePage }) => {
  await expect(page).toHaveURL(profilePage.urlPattern);
  await expect(profilePage.logoutButton).toBeVisible();
});

Then('I should see my username on the profile page', async ({ profilePage }) => {
  await expect(profilePage.loggedUsername).toHaveText(getUser('valid').username);
});

Then('I should see the error {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.errorMessage).toHaveText(message);
});

Then(/^I should (?:remain|be) on the login page$/, async ({ page, loginPage }) => {
  await expect(page).toHaveURL(loginPage.urlPattern);
  await expect(loginPage.loginButton).toBeVisible();
});

Then('the username and password fields should be flagged as invalid', async ({ loginPage }) => {
  await expect(loginPage.usernameInput).toHaveClass(loginPage.invalidFieldClass);
  await expect(loginPage.passwordInput).toHaveClass(loginPage.invalidFieldClass);
});

Then('the profile page should ask me to log in', async ({ profilePage }) => {
  await expect(profilePage.notLoggedInMessage).toBeVisible();
});

Then('I should see the message {string}', async ({ profilePage }, message: string) => {
  await expect(profilePage.notLoggedInMessage).toContainText(message);
});
