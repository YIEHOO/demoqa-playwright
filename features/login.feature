@critical @login
Feature: Authentication
  As a Book Store user
  I want to log in and out
  So that I can manage my personal book collection

  @smoke
  Scenario: Valid user logs in and reaches the profile
    When I log in as a "valid" user
    Then I should be on the profile page
    And I should see my username on the profile page

  Scenario: Invalid credentials are rejected
    When I log in as a "invalid" user
    Then I should see the error "Invalid username or password!"
    And I should remain on the login page

  Scenario: Empty credentials are rejected
    When I submit the login form without credentials
    Then the username and password fields should be flagged as invalid
    And I should remain on the login page

  Scenario: Logged-in user can log out
    Given I am logged in as a "valid" user
    When I log out
    Then I should be on the login page

  Scenario: Profile is protected after logout
    Given I am logged in as a "valid" user
    And I log out
    When I open the profile page
    Then the profile page should ask me to log in

  Scenario: Anonymous user cannot access the profile
    When I open the profile page
    Then I should see the message "Currently you are not logged into the Book Store application"
