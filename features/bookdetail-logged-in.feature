@critical @bookdetail
Feature: Book detail for logged-in users
  As a registered user
  I am offered to add the book I am looking at to my collection

  Scenario: A logged-in user can add the book from its details
    Given I am logged in as a "valid" user
    When I open the details of "Git Pocket Guide"
    Then I should see an option to add it to my collection
