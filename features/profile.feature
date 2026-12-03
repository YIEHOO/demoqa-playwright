@critical @profile
Feature: User profile
  As a registered user
  I want my profile to show my collection reliably
  So that I can trust the state of my books and my session

  Background:
    Given I am logged in as a "valid" user
    And my collection is empty

  Scenario: Profile of a user without books lists nothing
    When I open the profile page
    Then I should be on the profile page
    And my collection should be empty

  Scenario Outline: Profile shows the title, author and publisher of a collected book
    Given I have "<title>" in my collection
    When I open the profile page
    Then my profile should show "<title>" by "<author>" published by "<publisher>"

    Examples:
      | title             | author               | publisher       |
      | Git Pocket Guide  | Richard E. Silverman | O'Reilly Media  |
      | You Don't Know JS | Kyle Simpson         | O'Reilly Media  |

  Scenario: Collection persists after a page reload
    Given I have added the book "You Don't Know JS" from the store
    And I open the profile page
    When I reload the profile page
    Then I should be on the profile page
    And my profile should list "You Don't Know JS"

  Scenario: Collection persists across logout and login
    Given I have added the book "Speaking JavaScript" from the store
    And I open the profile page
    And I log out
    When I log in as a "valid" user
    Then I should be on the profile page
    And my profile should list "Speaking JavaScript"

  Scenario: Opening a collected book shows its details
    Given I have "Git Pocket Guide" in my collection
    And I open the profile page
    When I open the book "Git Pocket Guide" from my profile
    Then I should see the book title "Git Pocket Guide"

  Scenario: Go to the store from the profile
    Given I open the profile page
    When I go to the book store from my profile
    Then I should be on the book store page
