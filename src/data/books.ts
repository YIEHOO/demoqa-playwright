/** Expected data of a catalogue book. `pages` is a string because it is compared with the rendered text. */
export interface BookDetails {
  isbn: string;
  subTitle: string;
  author: string;
  publisher: string;
  pages: string;
  website: string;
}

/**
 * Book Store catalogue keyed by title.
 * Source: GET /BookStore/v1/Books (catalogue) and GET /BookStore/v1/Book?ISBN=<isbn> (one book), verified 2026-11.
 * To refresh: call the endpoint above for each ISBN and copy isbn, subTitle, author, publisher, pages and website.
 */
const CATALOGUE: Readonly<Record<string, BookDetails>> = {
  'Git Pocket Guide': {
    isbn: '9781449325862',
    subTitle: 'A Working Introduction',
    author: 'Richard E. Silverman',
    publisher: "O'Reilly Media",
    pages: '234',
    website: 'http://chimera.labs.oreilly.com/books/1230000000561/index.html',
  },
  'Learning JavaScript Design Patterns': {
    isbn: '9781449331818',
    subTitle: "A JavaScript and jQuery Developer's Guide",
    author: 'Addy Osmani',
    publisher: "O'Reilly Media",
    pages: '254',
    website: 'http://www.addyosmani.com/resources/essentialjsdesignpatterns/book/',
  },
  'Designing Evolvable Web APIs with ASP.NET': {
    isbn: '9781449337711',
    subTitle: 'Harnessing the Power of the Web',
    author: 'Glenn Block et al.',
    publisher: "O'Reilly Media",
    pages: '238',
    website: 'http://chimera.labs.oreilly.com/books/1234000001708/index.html',
  },
  'Speaking JavaScript': {
    isbn: '9781449365035',
    subTitle: 'An In-Depth Guide for Programmers',
    author: 'Axel Rauschmayer',
    publisher: "O'Reilly Media",
    pages: '460',
    website: 'http://speakingjs.com/',
  },
  "You Don't Know JS": {
    isbn: '9781491904244',
    subTitle: 'ES6 & Beyond',
    author: 'Kyle Simpson',
    publisher: "O'Reilly Media",
    pages: '278',
    website: 'https://github.com/getify/You-Dont-Know-JS/tree/master/es6%20&%20beyond',
  },
  'Programming JavaScript Applications': {
    isbn: '9781491950296',
    subTitle: 'Robust Web Architecture with Node, HTML5, and Modern JS Libraries',
    author: 'Eric Elliott',
    publisher: "O'Reilly Media",
    pages: '254',
    website: 'http://chimera.labs.oreilly.com/books/1234000000262/index.html',
  },
  'Eloquent JavaScript, Second Edition': {
    isbn: '9781593275846',
    subTitle: 'A Modern Introduction to Programming',
    author: 'Marijn Haverbeke',
    publisher: 'No Starch Press',
    pages: '472',
    website: 'http://eloquentjavascript.net/',
  },
  'Understanding ECMAScript 6': {
    isbn: '9781593277574',
    subTitle: 'The Definitive Guide for JavaScript Developers',
    author: 'Nicholas C. Zakas',
    publisher: 'No Starch Press',
    pages: '352',
    website: 'https://leanpub.com/understandinges6/read',
  },
};

export function getBookDetails(title: string): BookDetails {
  const book = CATALOGUE[title];
  if (!book) throw new Error(`Unknown book "${title}" - add it to src/data/books.ts`);
  return book;
}

export function getIsbn(title: string): string {
  return getBookDetails(title).isbn;
}

/** First `count` titles of the catalogue, used when a scenario only needs "some" books. */
export function getTitles(count: number): string[] {
  return Object.keys(CATALOGUE).slice(0, count);
}
