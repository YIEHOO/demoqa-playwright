@critical @bookdetail
Feature: Book detail for visitors
  As a visitor
  I can open a book from the catalogue and see its full details

  # The "Unknown ISBN" scenario from docs/test-analysis.md is intentionally not automated:
  # the behaviour is unverified and should be confirmed manually first.

  Scenario Outline: A book shows its catalogue details
    When I open the details of "<title>"
    Then the book details should match the catalogue for "<title>"
    And the book description should not be empty

    Examples:
      | title                      |
      | Git Pocket Guide           |
      | Speaking JavaScript        |
      | Understanding ECMAScript 6 |

  Scenario: The details page is addressed by the ISBN
    When I open the details of "Speaking JavaScript"
    Then the URL should contain the ISBN of "Speaking JavaScript"

  Scenario: Back to the store from a book
    Given I have opened the details of "Git Pocket Guide"
    When I go back to the book store
    Then I should be on the book store page
    And I should see 8 books in the table
