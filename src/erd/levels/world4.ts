import { spec } from '../spec'
import type { ErdLevel } from './types'

const W = 4

export const world4: ErdLevel[] = [
  {
    id: 31,
    world: W,
    title: 'Junction table',
    concept: 'Resolving many-to-many',
    scenario:
      'A database can’t store a many-to-many line directly: neither table can hold a list of the other’s keys.\n\nReplace the **student**–**course** line with an **enrollment** table in between. Each enrollment is one student in one course. A student has zero or more enrollments; so does a course.\n\nGive `Enrollment` a foreign key to each side. (To delete a line, click one of its ends.)',
    tray: { tables: ['Course', 'Enrollment', 'Student'], columns: ['course_id', 'id', 'student_id'] },
    start: {
      tables: { Student: [0, 0, ['id*', 'name']], Course: [480, 0, ['id*', 'title']] },
      rels: ['Student }o--o{ Course'],
    },
    solution: spec({ Student: ['id*', 'name'], Course: ['id*', 'title'], Enrollment: ['id*', 'student_id>Student', 'course_id>Course'] }, [
      'Student ||--o{ Enrollment',
      'Course ||--o{ Enrollment',
    ]),
    accept: [
      spec({ Student: ['id*', 'name'], Course: ['id*', 'title'], Enrollment: ['student_id*>Student', 'course_id*>Course'] }, [
        'Student ||--o{ Enrollment',
        'Course ||--o{ Enrollment',
      ]),
    ],
    hints: [
      'The many-to-many line becomes two one-to-many lines, both with the crow’s foot at `Enrollment`.',
      '`Enrollment` gets `student_id` → Student and `course_id` → Course. Its own key can be an `id`, or both foreign keys together.',
    ],
  },
  {
    id: 32,
    world: W,
    title: 'Facts about the pair',
    concept: 'Junction attributes',
    scenario:
      'An **order** contains one or more **products**, and a product appears in zero or more orders. Each product on an order has a `quantity`.\n\nThe quantity isn’t about the order alone or the product alone: it belongs to the pair. Model it with an **order line** table.',
    tray: { tables: ['Order', 'OrderLine', 'Product'], columns: ['id', 'order_id', 'product_id', 'quantity'] },
    start: { tables: { Order: [0, 0, ['id*', 'placed_at']], Product: [480, 0, ['id*', 'name', 'price']] } },
    solution: spec(
      {
        Order: ['id*', 'placed_at'],
        Product: ['id*', 'name', 'price'],
        OrderLine: ['order_id*>Order', 'product_id*>Product', 'quantity'],
      },
      ['Order ||--|{ OrderLine', 'Product ||--o{ OrderLine'],
    ),
    accept: [
      spec(
        {
          Order: ['id*', 'placed_at'],
          Product: ['id*', 'name', 'price'],
          OrderLine: ['id*', 'order_id>Order', 'product_id>Product', 'quantity'],
        },
        ['Order ||--|{ OrderLine', 'Product ||--o{ OrderLine'],
      ),
    ],
    hints: [
      '“An order contains one or more products” puts one-or-many next to `OrderLine` on the order’s line.',
      '`quantity` lives on `OrderLine`, beside its two foreign keys.',
    ],
  },
  {
    id: 33,
    world: W,
    title: 'Two-column key',
    concept: 'Composite key',
    scenario:
      'A film site records which **actors** appear in which **films**, and the `role_name` they played. An actor plays one role per film.\n\nThis time, don’t add an `id`: key **casting** rows by the film and the actor together. Both columns are part of the primary key **and** foreign keys (badge: PK FK). Films and actors each have zero or more castings.',
    tray: { tables: ['Actor', 'Casting', 'Film'], columns: ['actor_id', 'film_id', 'id', 'role_name'] },
    start: { tables: { Film: [0, 0, ['id*', 'title']], Actor: [480, 0, ['id*', 'name']] } },
    solution: spec(
      { Film: ['id*', 'title'], Actor: ['id*', 'name'], Casting: ['film_id*>Film', 'actor_id*>Actor', 'role_name'] },
      ['Film ||--o{ Casting', 'Actor ||--o{ Casting'],
    ),
    hints: ['Click a badge three times for PK FK. A primary key made of two columns is a **composite key**: the pair must be unique, not each column.'],
  },
  {
    id: 34,
    world: W,
    title: 'Natural pair',
    concept: 'Composite key',
    scenario:
      'A **flight** is identified by its `airline_code` and `flight_number` together (`AM 400`): neither is unique on its own. Each flight also has a `departs_at` time.',
    tray: { tables: ['Flight'], columns: ['airline_code', 'departs_at', 'flight_number', 'id'] },
    solution: spec({ Flight: ['airline_code*', 'flight_number*', 'departs_at'] }),
    hints: ['Two PK badges, and no `id`: the story already gives you a unique pair.'],
  },
  {
    id: 35,
    world: W,
    title: 'Room 101 (which one?)',
    concept: 'Weak entity',
    scenario:
      'A campus has **buildings** (`id`, `name`). Each **room** has a `room_number` and a `capacity`, but room numbers repeat: every building has a room 101.\n\nA room can’t be identified without its building. That makes it a **weak entity**: its key is the building’s key plus its own number. Each room is in exactly one building; a building has one or more rooms.',
    tray: { tables: ['Building', 'Room'], columns: ['building_id', 'capacity', 'id', 'name', 'room_number'] },
    start: { tables: { Building: [0, 0, ['id*', 'name']] } },
    solution: spec({ Building: ['id*', 'name'], Room: ['building_id*>Building', 'room_number*', 'capacity'] }, ['Building ||--|{ Room']),
    hints: ['`Room`’s primary key is `building_id` (PK FK) plus `room_number` (PK).'],
  },
  {
    id: 36,
    world: W,
    title: 'Who’s the boss?',
    concept: 'Self-reference',
    scenario:
      'Every **employee** has zero or one **manager**, and the manager is an employee too. A manager has zero or more direct reports.\n\nDraw a line from `Employee` back to itself: drag from an edge dot out and drop it on the same table. Then store the manager as `manager_id`.',
    tray: { tables: ['Employee', 'Manager'], columns: ['manager_id'] },
    start: { tables: { Employee: [0, 0, ['id*', 'name']] } },
    solution: spec({ Employee: ['id*', 'name', 'manager_id>Employee'] }, ['Employee |o--o{ Employee']),
    hints: [
      'Managers aren’t a separate table: they’re rows in `Employee`. Leave `Manager` out.',
      'One end of the loop is zero or one (the manager), the other zero or many (the reports). `manager_id` is an FK pointing at `Employee` itself.',
    ],
  },
  {
    id: 37,
    world: W,
    title: 'Sender and receiver',
    concept: 'Two relationships, same tables',
    scenario:
      'A chat app stores **messages** with a `body`. Each message has exactly one sender and exactly one receiver, and both are **users**. A user sends zero or more messages and receives zero or more.\n\nThat’s two different relationships between the same two tables: draw two lines.',
    tray: { tables: ['Message', 'Receiver', 'Sender', 'User'], columns: ['body', 'id', 'receiver_id', 'sender_id', 'user_id'] },
    start: { tables: { User: [0, 0, ['id*', 'name']], Message: [480, 0] } },
    solution: spec({ User: ['id*', 'name'], Message: ['id*', 'body', 'sender_id>User', 'receiver_id>User'] }, [
      'User ||--o{ Message',
      'User ||--o{ Message',
    ]),
    hints: [
      'Senders and receivers are both users: no extra tables. Draw a second line between `User` and `Message`; it sits beside the first.',
      '`Message` gets `sender_id` and `receiver_id`, both FKs to `User`.',
    ],
  },
  {
    id: 38,
    world: W,
    title: 'Followers',
    concept: 'Recursive many-to-many',
    scenario:
      'On a social app, a **user** can follow zero or more users and be followed by zero or more users.\n\nThat’s many-to-many between `User` and itself, so it needs a junction table: **follow**, keyed by `follower_id` and `followed_id` together. Each follow row has exactly one follower and exactly one followed user.',
    tray: { tables: ['Follow', 'User'], columns: ['followed_id', 'follower_id', 'id'] },
    start: { tables: { User: [0, 0, ['id*', 'handle']] } },
    solution: spec({ User: ['id*', 'handle'], Follow: ['follower_id*>User', 'followed_id*>User'] }, ['User ||--o{ Follow', 'User ||--o{ Follow']),
    hints: ['Two lines from `User` to `Follow`, one per role. Both columns of `Follow` are PK FK, pointing at `User`.'],
  },
  {
    id: 39,
    world: W,
    title: 'Category tree',
    concept: 'Self-reference',
    scenario:
      'A shop sorts **products** into **categories**, and categories nest: `Shoes` sits inside `Clothing`. A category has zero or one parent and zero or more children. Top-level categories have no parent.\n\nEach product (`id`, `name`) is in exactly one category; a category has zero or more products.',
    tray: { tables: ['Category', 'Product', 'Subcategory'], columns: ['category_id', 'id', 'name', 'parent_id'] },
    solution: spec({ Category: ['id*', 'name', 'parent_id>Category'], Product: ['id*', 'name', 'category_id>Category'] }, [
      'Category |o--o{ Category',
      'Category ||--o{ Product',
    ]),
    hints: ['A subcategory is still a category: one table with a loop. `parent_id` is the loop’s foreign key.'],
  },
  {
    id: 40,
    world: W,
    title: 'Tiny social network',
    concept: 'Put it together',
    scenario:
      '**Users** (`id`, `name`) write **posts** (`id`, `body`): each post has exactly one author.\n\n**Comments** (`id`, `body`) are on exactly one post and by exactly one user. A comment can reply to zero or one other comment (`reply_to_id`), and have zero or more replies.\n\nUsers **like** posts: a like is one user and one post, keyed by both. Users and posts each have zero or more of everything.',
    tray: {
      tables: ['Comment', 'Like', 'Post', 'Reply', 'User'],
      columns: ['author_id', 'body', 'id', 'name', 'post_id', 'reply_to_id', 'user_id'],
    },
    solution: spec(
      {
        User: ['id*', 'name'],
        Post: ['id*', 'body', 'author_id>User'],
        Comment: ['id*', 'body', 'post_id>Post', 'author_id>User', 'reply_to_id>Comment'],
        Like: ['user_id*>User', 'post_id*>Post'],
      },
      ['User ||--o{ Post', 'Post ||--o{ Comment', 'User ||--o{ Comment', 'Comment |o--o{ Comment', 'User ||--o{ Like', 'Post ||--o{ Like'],
    ),
    hints: [
      'Four tables, six lines. A reply is a comment, so it’s a loop on `Comment`, not a new table.',
      'Posts and comments both use `author_id` → User. `Like` is keyed by `user_id` + `post_id`.',
    ],
  },
]
