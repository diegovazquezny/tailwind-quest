import { spec } from '../spec'
import type { ErdLevel } from './types'

const W = 1

export const world1: ErdLevel[] = [
  {
    id: 1,
    world: W,
    title: 'One table',
    concept: 'Entities',
    scenario:
      'A bakery wants to keep a list of its **cakes**.\n\nAn **entity** is a kind of thing you keep data about, and each one becomes a table. Drag `Cake` from the tray onto the canvas.',
    tray: { tables: ['Cake'] },
    solution: spec({ Cake: [] }),
    hints: ['Grab the dark `Cake` chip above the canvas and drop it anywhere on the grid. You can also tap it.'],
  },
  {
    id: 2,
    world: W,
    title: 'Two tables',
    concept: 'Entities',
    scenario: 'The bakery also wants to list its **bakers**.\n\nPut both tables on the canvas. They aren’t connected yet: that comes next.',
    tray: { tables: ['Baker', 'Cake'] },
    solution: spec({ Baker: [], Cake: [] }),
    hints: ['Each kind of thing gets its own table: one for bakers, one for cakes.'],
  },
  {
    id: 3,
    world: W,
    title: 'Fix the ends',
    concept: 'Reading a line',
    scenario:
      'Someone drew this diagram, but it says each author wrote exactly one book.\n\nThe real rule: each **book** has exactly one **author**, and an author can have written **zero or more** books (new authors haven’t published yet).\n\nClick the end of the line next to `Book` and pick the right symbol.',
    tray: { tables: ['Author', 'Book'] },
    start: {
      tables: { Author: [0, 0], Book: [360, 0] },
      rels: ['Author ||--|| Book'],
    },
    solution: spec({ Author: [], Book: [] }, ['Author ||--o{ Book']),
    hints: [
      'Read an end by standing at the **other** table: “one author has … books.” The symbol next to `Book` answers that.',
      'A crow’s foot (three prongs) means many. A circle means zero is allowed.',
    ],
  },
  {
    id: 4,
    world: W,
    title: 'Draw a line',
    concept: 'One-to-many',
    scenario:
      'A shop records **customers** and their **orders**.\n\nEach order is placed by exactly one customer. A customer can place zero or more orders.\n\nHover or tap a table to see the blue dots on its edges, then drag from a dot to the other table.',
    tray: { tables: ['Customer', 'Order'] },
    solution: spec({ Customer: [], Order: [] }, ['Customer ||--o{ Order']),
    hints: [
      'A new line starts as “exactly one” on both ends. Click each end to change it.',
      'Next to `Customer`: exactly one (an order has one customer). Next to `Order`: zero or many.',
    ],
  },
  {
    id: 5,
    world: W,
    title: 'One or many?',
    concept: 'Required many',
    scenario:
      'A league tracks **teams** and **players**.\n\nEvery team has **one or more** players: a team with nobody on it isn’t allowed. Every player plays for exactly one team.',
    tray: { tables: ['Player', 'Team'] },
    solution: spec({ Team: [], Player: [] }, ['Team ||--|{ Player']),
    hints: ['“One or more” is a crow’s foot with a bar: zero isn’t allowed, so there’s no circle.'],
  },
  {
    id: 6,
    world: W,
    title: 'A chain',
    concept: 'Several relationships',
    scenario:
      'A food guide is organized by place.\n\nA **country** has one or more **cities**, and each city is in exactly one country. A city has zero or more **restaurants**, and each restaurant is in exactly one city.',
    tray: { tables: ['City', 'Country', 'Restaurant'] },
    solution: spec({ Country: [], City: [], Restaurant: [] }, ['Country ||--|{ City', 'City ||--o{ Restaurant']),
    hints: [
      'Two separate lines: Country to City, and City to Restaurant. Restaurants don’t connect to countries directly: you can reach the country through the city.',
    ],
  },
  {
    id: 7,
    world: W,
    title: 'A star',
    concept: 'Several relationships',
    scenario:
      'A blog has **posts** at its center.\n\nEach post is written by exactly one **author**; an author can have zero or more posts. Each post is filed under exactly one **category**; a category can hold zero or more posts. A post can have zero or more **comments**, and each comment belongs to exactly one post.',
    tray: { tables: ['Author', 'Category', 'Comment', 'Post'] },
    solution: spec({ Author: [], Category: [], Post: [], Comment: [] }, ['Author ||--o{ Post', 'Category ||--o{ Post', 'Post ||--o{ Comment']),
    hints: ['Every line touches `Post`. Put it in the middle and the other three around it.'],
  },
  {
    id: 8,
    world: W,
    title: 'Read it backwards',
    concept: 'Both directions',
    scenario:
      'A box office sells **tickets**.\n\nEvery ticket is for exactly one **concert**, and a concert sells zero or more tickets. Every concert is held at exactly one **venue**; a venue hosts one or more concerts.',
    tray: { tables: ['Concert', 'Ticket', 'Venue'] },
    solution: spec({ Venue: [], Concert: [], Ticket: [] }, ['Venue ||--|{ Concert', 'Concert ||--o{ Ticket']),
    hints: ['Each sentence describes one end. “Every ticket is for exactly one concert” sets the end next to `Concert`.'],
  },
  {
    id: 9,
    world: W,
    title: 'Not every noun',
    concept: 'Choosing entities',
    scenario:
      'The only vet clinic in Springfield records **pets** and their **owners**.\n\nEach pet has exactly one owner; an owner has one or more pets. Each **visit** is for exactly one pet, and a pet can have zero or more visits.\n\nThe tray has more names than you need.',
    tray: { tables: ['City', 'Clinic', 'Owner', 'Pet', 'Visit'] },
    solution: spec({ Owner: [], Pet: [], Visit: [] }, ['Owner ||--|{ Pet', 'Pet ||--o{ Visit']),
    hints: ['There is only one clinic, in one city. A table that would only ever hold one row isn’t worth making: leave `Clinic` and `City` out.'],
  },
  {
    id: 10,
    world: W,
    title: 'Mini library',
    concept: 'Put it together',
    scenario:
      'The City Library has several **branches**.\n\nEach **copy** of a book sits at exactly one branch; a branch holds zero or more copies. Each copy is of exactly one **title**, and a title has one or more copies.\n\n**Members** borrow copies. Each **loan** is of exactly one copy by exactly one member. A copy can have zero or more loans over time, and a member can have zero or more loans.',
    tray: { tables: ['Branch', 'Copy', 'Library', 'Loan', 'Member', 'Title'] },
    solution: spec({ Branch: [], Title: [], Copy: [], Member: [], Loan: [] }, [
      'Branch ||--o{ Copy',
      'Title ||--|{ Copy',
      'Copy ||--o{ Loan',
      'Member ||--o{ Loan',
    ]),
    hints: [
      'There’s one library, so it doesn’t need a table. Five tables, four lines.',
      '`Loan` sits between `Copy` and `Member`: one line to each.',
    ],
  },
]
