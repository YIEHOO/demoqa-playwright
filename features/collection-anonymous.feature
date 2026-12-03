@critical @collection
Feature: Collection access for anonymous visitors
  As an anonymous visitor
  I cannot build a collection

  Scenario: Anonymous user cannot add a book
    When I open the details of "Git Pocket Guide"
    Then I should see the book title "Git Pocket Guide"
    And I should not see an option to add it to my collection
