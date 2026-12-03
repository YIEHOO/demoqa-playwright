@critical @bookstore
Feature: Browse the book store
  As a visitor
  I can browse and search the catalogue without logging in

  Background:
    Given I am on the book store page

  Scenario: The catalogue lists all books
    Then I should see 8 books in the table

  Scenario: Every listed book shows its details
    Then each book should show a title, an author and a publisher

  Scenario Outline: Search finds books by text
    When I search for "<term>"
    Then I should see <count> books in the table
    And the table should only list books matching "<term>"

    Examples:
      | term      | count |
      | Git       | 1     |
      | java      | 4     |
      | Silverman | 1     |
      | no starch | 2     |

  Scenario: Search is case insensitive
    When I search for "GIT POCKET"
    Then I should see the book "Git Pocket Guide" in the table

  Scenario: Search without result shows an empty table
    When I search for "zzzxyz"
    Then I should see 0 books in the table

  Scenario: Search without result shows no pages
    When I search for "zzzxyz"
    Then the page should show "Page 1 of 0"

  Scenario: Clearing the search restores the full catalogue
    Given I have searched for "java"
    When I clear the search
    Then I should see 8 books in the table
