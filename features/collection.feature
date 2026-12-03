@critical @collection
Feature: Collection management
  As a registered user
  I want to add books to and remove books from my collection
  So that my profile reflects the books I care about

  Background:
    Given I am logged in as a "valid" user
    And my collection is empty

  @smoke
  Scenario: Add a book to my collection
    When I add the book "Git Pocket Guide" to my collection
    Then I should be notified "Book added to your collection."
    And my collection should contain "Git Pocket Guide"

  Scenario: Adding the same book twice is refused
    Given I have "Git Pocket Guide" in my collection
    When I add the book "Git Pocket Guide" to my collection
    Then I should be notified "Book already present in the your collection!"
    And my collection should contain "Git Pocket Guide" only once

  Scenario: Remove a book from my collection
    Given I have "Speaking JavaScript" in my collection
    When I open the profile page
    And I delete the book "Speaking JavaScript" from my profile
    And I confirm the deletion
    Then my profile should not list "Speaking JavaScript"

  Scenario: Cancelling the deletion keeps the book
    Given I have "Speaking JavaScript" in my collection
    When I open the profile page
    And I delete the book "Speaking JavaScript" from my profile
    And I cancel the deletion
    Then my profile should list "Speaking JavaScript"

  # PRODUCT BUG: after "Delete All Books" > OK, DELETE /BookStore/v1/Books returns 204 and the backend collection is
  # empty (verified after reload), but the profile table keeps listing the books and no alert is shown.
  # No tracker ID exists for this bug. If this scenario fails for a DIFFERENT reason (e.g. login, setup, selectors),
  # re-check it manually: @fail would mask a genuine regression as an "expected failure".
  # Expected: the table empties immediately. @fail = Playwright test.fail(): stays green while the bug exists, goes red once fixed.
  @bug @fail
  Scenario: Delete all books empties the collection
    Given I have 2 books in my collection
    When I open the profile page
    And I delete all my books
    And I confirm the deletion
    Then my collection should be empty
