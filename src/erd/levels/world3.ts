import { spec } from '../spec'
import type { ErdLevel } from './types'

const W = 3

export const world3: ErdLevel[] = [
  {
    id: 21,
    world: W,
    title: 'Columns',
    concept: 'Attributes',
    scenario:
      'Tables hold **columns**: the facts you store about each row.\n\nFor each **book**, the shop keeps its `title`, the `author_name` and the `year` it came out. Add the table, then drag each column onto it (or select the table and tap a column).',
    tray: { tables: ['Book'], columns: ['author_name', 'title', 'year'] },
    solution: spec({ Book: ['title', 'author_name', 'year'] }),
    hints: ['Drop a column chip right on top of the `Book` table. Tapping works too, once the table is selected.'],
  },
  {
    id: 22,
    world: W,
    title: 'Pick the key',
    concept: 'Primary key',
    scenario:
      'A **primary key** (PK) is the column that tells rows apart: it must be unique and never change.\n\nEach **member** gets a `member_number` printed on their card, never reused. Members also have a `name` and an `email`, and people change emails.\n\nAdd the columns, then click the key badge next to the right one until it says **PK**.',
    tray: { tables: ['Member'], columns: ['email', 'member_number', 'name'] },
    solution: spec({ Member: ['member_number*', 'name', 'email'] }),
    hints: ['Names repeat and emails change. The card number is unique and fixed.', 'Click the small badge at the left of a column: none → PK → FK → PK FK.'],
  },
  {
    id: 23,
    world: W,
    title: 'Make one up',
    concept: 'Surrogate key',
    scenario:
      'A store lists **products** with a `name` and a `price`. Names and prices change, and two products can share a name.\n\nWhen nothing in the data is unique and stable, add a made-up `id` and make it the key: a **surrogate key**.',
    tray: { tables: ['Product'], columns: ['id', 'name', 'price'] },
    solution: spec({ Product: ['id*', 'name', 'price'] }),
    hints: ['`id` is the primary key. `name` and `price` stay plain columns.'],
  },
  {
    id: 24,
    world: W,
    title: 'Where the key goes',
    concept: 'Foreign key',
    scenario:
      'A **foreign key** (FK) is a column that points at another table’s primary key. It’s how the database stores a line.\n\nEach **order** has exactly one **customer**; a customer has zero or more orders. Add `customer_id` to the table that needs it and mark it **FK**.',
    tray: { tables: ['Customer', 'Order'], columns: ['customer_id', 'order_id'] },
    start: {
      tables: { Customer: [0, 0, ['id*', 'name']], Order: [360, 0, ['id*', 'placed_at']] },
      rels: ['Customer ||--o{ Order'],
    },
    solution: spec({ Customer: ['id*', 'name'], Order: ['id*', 'placed_at', 'customer_id>Customer'] }, ['Customer ||--o{ Order']),
    hints: [
      'One customer can have many orders, so a customer row can’t hold all their order ids. Each order can hold its one customer.',
      'The foreign key goes on the **many** side: `Order.customer_id`. Click its badge twice to reach FK.',
    ],
  },
  {
    id: 25,
    world: W,
    title: 'Key in a one-to-one',
    concept: 'Foreign key',
    scenario:
      'Each **user** has zero or one **profile**, and each profile belongs to exactly one user.\n\nIn a one-to-one, the foreign key can go on either side. Add one and mark it FK.',
    tray: { tables: ['Profile', 'User'], columns: ['profile_id', 'user_id'] },
    start: {
      tables: { User: [0, 0, ['id*', 'email']], Profile: [360, 0, ['id*', 'bio']] },
      rels: ['User ||--o| Profile'],
    },
    solution: spec({ User: ['id*', 'email'], Profile: ['id*', 'bio', 'user_id>User'] }, ['User ||--o| Profile']),
    accept: [spec({ User: ['id*', 'email', 'profile_id>Profile'], Profile: ['id*', 'bio'] }, ['User ||--o| Profile'])],
    hints: [
      'Both work. `Profile.user_id` is the tidier choice: every profile has a user, so it’s never empty, while `User.profile_id` would be empty for users without a profile.',
    ],
  },
  {
    id: 26,
    world: W,
    title: 'Allowed to be empty',
    concept: 'Optional foreign key',
    scenario:
      'New **employees** may not have a **department** yet. Once assigned, an employee is in one department; a department has zero or more employees.\n\nConnect them, add the foreign key, and make the line say the department is optional.',
    tray: { tables: ['Department', 'Employee'], columns: ['department_id', 'employee_id'] },
    start: { tables: { Department: [0, 0, ['id*', 'name']], Employee: [360, 0, ['id*', 'name']] } },
    solution: spec({ Department: ['id*', 'name'], Employee: ['id*', 'name', 'department_id>Department'] }, ['Department |o--o{ Employee']),
    hints: [
      'An optional parent means the foreign key may be empty. On the diagram, that’s a circle next to `Department`.',
      '`Employee.department_id` is the FK. Next to `Department`: zero or one. Next to `Employee`: zero or many.',
    ],
  },
  {
    id: 27,
    world: W,
    title: 'Two foreign keys',
    concept: 'Several foreign keys',
    scenario:
      'A library records **loans**. Each loan is of exactly one **copy** and by exactly one **member**, and has a `due_date`. A member has zero or more loans; so does a copy.\n\nDraw both lines and give `Loan` both foreign keys.',
    tray: { tables: ['Copy', 'Loan', 'Member'], columns: ['copy_id', 'due_date', 'loan_id', 'member_id'] },
    start: { tables: { Member: [0, 0, ['id*', 'name']], Loan: [320, 120, ['id*']], Copy: [640, 0, ['id*', 'barcode']] } },
    solution: spec({ Member: ['id*', 'name'], Copy: ['id*', 'barcode'], Loan: ['id*', 'due_date', 'member_id>Member', 'copy_id>Copy'] }, [
      'Member ||--o{ Loan',
      'Copy ||--o{ Loan',
    ]),
    hints: [
      '`Loan` is on the many side of both lines, so it holds both keys.',
      'If an FK points at the wrong table, pick the right one from the small menu next to it.',
    ],
  },
  {
    id: 28,
    world: W,
    title: 'Natural keys',
    concept: 'Natural key',
    scenario:
      'Every **country** already has a unique two-letter `code` (like `MX`), and codes don’t change. Use it as the key: a **natural key**.\n\nEach **city** has an `id`, a `name` and exactly one country; a country has one or more cities. Store the country on the city as `country_code`.',
    tray: { tables: ['City', 'Country'], columns: ['code', 'country_code', 'id', 'name'] },
    solution: spec({ Country: ['code*', 'name'], City: ['id*', 'name', 'country_code>Country'] }, ['Country ||--|{ City']),
    hints: [
      'Both tables have a `name` column: drop it on each. `Country` uses `code` as its PK, so it doesn’t need an `id`.',
      'A foreign key points at the other table’s primary key, whatever it’s called: `City.country_code` → `Country`.',
    ],
  },
  {
    id: 29,
    world: W,
    title: 'Keyed blog',
    concept: 'Keys everywhere',
    scenario:
      'A blog stores **authors** (`id`, `name`), **posts** (`id`, `title`) and **comments** (`id`, `body`).\n\nEach post has exactly one author; an author has zero or more posts. Each comment is on exactly one post; a post has zero or more comments.',
    tray: { tables: ['Author', 'Comment', 'Post'], columns: ['author_id', 'body', 'comment_id', 'id', 'name', 'post_id', 'title'] },
    solution: spec({ Author: ['id*', 'name'], Post: ['id*', 'title', 'author_id>Author'], Comment: ['id*', 'body', 'post_id>Post'] }, [
      'Author ||--o{ Post',
      'Post ||--o{ Comment',
    ]),
    hints: ['Each table gets its own `id` as the PK. Each many side gets one FK: `Post.author_id` and `Comment.post_id`.'],
  },
  {
    id: 30,
    world: W,
    title: 'Vet clinic, keyed',
    concept: 'Put it together',
    scenario:
      'A vet clinic keeps:\n\n**Owners** with a `name` and `phone`. **Pets** with a `name` and `species`; each pet has exactly one owner, and an owner has one or more pets. **Vets** with a `name`.\n\n**Visits** with the day they happened (`visited_on`): each visit is for exactly one pet and with exactly one vet. Pets and vets each have zero or more visits.\n\nEvery table gets an `id` key. Don’t store the same fact twice.',
    tray: {
      tables: ['Owner', 'Pet', 'Vet', 'Visit'],
      columns: ['id', 'name', 'owner_id', 'owner_name', 'pet_id', 'phone', 'species', 'vet_id', 'visited_on'],
    },
    solution: spec(
      {
        Owner: ['id*', 'name', 'phone'],
        Pet: ['id*', 'name', 'species', 'owner_id>Owner'],
        Vet: ['id*', 'name'],
        Visit: ['id*', 'visited_on', 'pet_id>Pet', 'vet_id>Vet'],
      },
      ['Owner ||--|{ Pet', 'Pet ||--o{ Visit', 'Vet ||--o{ Visit'],
    ),
    hints: [
      '`owner_name` would copy the owner’s name into every pet row. The pet already points at its owner, so leave it out.',
      'Three lines and three foreign keys: `Pet.owner_id`, `Visit.pet_id`, `Visit.vet_id`.',
    ],
  },
]
