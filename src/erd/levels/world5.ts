import { spec } from '../spec'
import type { ErdLevel } from './types'

const W = 5

export const world5: ErdLevel[] = [
  {
    id: 41,
    world: W,
    title: 'Phone 1, phone 2, phone 3',
    concept: '1NF: repeating groups',
    scenario:
      'Someone built a **contact** table with `phone_1`, `phone_2` and `phone_3`. What about a fourth number? And searching for a number means checking three columns.\n\nRepeating columns break **first normal form**. Move phone numbers to their own **phone** table: each phone (`id`, `number`) belongs to exactly one contact, and a contact has zero or more phones.',
    tray: { tables: ['Contact', 'Phone'], columns: ['contact_id', 'id', 'number'] },
    start: { tables: { Contact: [0, 0, ['id*', 'name', 'phone_1', 'phone_2', 'phone_3']] } },
    solution: spec({ Contact: ['id*', 'name'], Phone: ['id*', 'number', 'contact_id>Contact'] }, ['Contact ||--o{ Phone']),
    hints: ['Remove the three phone columns from `Contact` (the ✕ at the end of each row), then add `Phone` with a foreign key back.'],
  },
  {
    id: 42,
    world: W,
    title: 'A list in a cell',
    concept: '1NF: one value per cell',
    scenario:
      'The `ingredients` column of **recipe** holds text like `flour, eggs, milk`. You can’t ask “which recipes use eggs?” without picking strings apart.\n\nGive **ingredients** (`id`, `name`) their own table. A recipe uses one or more ingredients, an ingredient appears in zero or more recipes, and each use has an `amount`. Key the in-between table, **recipe ingredient**, by both foreign keys.',
    tray: { tables: ['Ingredient', 'Recipe', 'RecipeIngredient'], columns: ['amount', 'id', 'ingredient_id', 'name', 'recipe_id'] },
    start: { tables: { Recipe: [0, 0, ['id*', 'name', 'ingredients']] } },
    solution: spec(
      {
        Recipe: ['id*', 'name'],
        Ingredient: ['id*', 'name'],
        RecipeIngredient: ['recipe_id*>Recipe', 'ingredient_id*>Ingredient', 'amount'],
      },
      ['Recipe ||--|{ RecipeIngredient', 'Ingredient ||--o{ RecipeIngredient'],
    ),
    hints: [
      'Drop the `ingredients` column. Recipes and ingredients are many-to-many, so they need a junction table.',
      '“A recipe uses one or more ingredients” → one-or-many next to `RecipeIngredient` on the recipe’s line.',
    ],
  },
  {
    id: 43,
    world: W,
    title: 'Half the key',
    concept: '2NF: partial dependency',
    scenario:
      '**Order line** is keyed by `order_id` + `product_id`. But it also stores `product_name` and `unit_price`, and those depend only on the product, not on the order. Rename a product and you have to fix every order line.\n\nA column that depends on just part of the key breaks **second normal form**. Move product facts to a **product** table (`id`, `name`, `price`). A product appears on zero or more order lines.',
    tray: { tables: ['Order', 'OrderLine', 'Product'], columns: ['id', 'name', 'price'] },
    start: {
      tables: {
        Order: [0, 0, ['id*', 'placed_at']],
        OrderLine: [420, 0, ['order_id*>Order', 'product_id*', 'quantity', 'product_name', 'unit_price']],
      },
      rels: ['Order ||--|{ OrderLine'],
    },
    solution: spec(
      {
        Order: ['id*', 'placed_at'],
        OrderLine: ['order_id*>Order', 'product_id*>Product', 'quantity'],
        Product: ['id*', 'name', 'price'],
      },
      ['Order ||--|{ OrderLine', 'Product ||--o{ OrderLine'],
    ),
    hints: [
      '`quantity` depends on both the order and the product, so it stays. `product_name` and `unit_price` move out.',
      'Once `Product` exists, `OrderLine.product_id` becomes PK FK.',
    ],
  },
  {
    id: 44,
    world: W,
    title: 'Facts about a fact',
    concept: '3NF: transitive dependency',
    scenario:
      '**Employee** stores `department_id`, `department_name` and `department_floor`. The name and floor depend on the department, not on the employee: a department that moves floors means editing every employee row.\n\nA column that depends on another non-key column breaks **third normal form**. Pull out a **department** table (`id`, `name`, `floor`). Each employee is in exactly one department; a department has zero or more employees.',
    tray: { tables: ['Department', 'Employee'], columns: ['floor', 'id', 'name'] },
    start: { tables: { Employee: [0, 0, ['id*', 'name', 'department_id', 'department_name', 'department_floor']] } },
    solution: spec({ Employee: ['id*', 'name', 'department_id>Department'], Department: ['id*', 'name', 'floor'] }, ['Department ||--o{ Employee']),
    hints: ['Keep `department_id` on `Employee`, now as an FK. Its name and floor move to `Department`.'],
  },
  {
    id: 45,
    world: W,
    title: 'The spreadsheet',
    concept: 'Normalize it all',
    scenario:
      'A teacher’s **grade sheet** has one row per student per course: `student_name`, `student_email`, `course_title`, `teacher_name`, `grade`. Every course row repeats its teacher; every student row repeats their email.\n\nTurn it into proper tables and delete the sheet:\n\n**Students** (`id`, `name`, `email`). **Teachers** (`id`, `name`). **Courses** (`id`, `title`), each taught by exactly one teacher; a teacher teaches zero or more. **Enrollments** hold the `grade`, one per student per course, keyed by both. Students and courses each have zero or more enrollments.',
    tray: {
      tables: ['Course', 'Enrollment', 'GradeSheet', 'Student', 'Teacher'],
      columns: ['course_id', 'email', 'grade', 'id', 'name', 'student_id', 'teacher_id', 'title'],
    },
    start: { tables: { GradeSheet: [0, 0, ['student_name', 'student_email', 'course_title', 'teacher_name', 'grade']] } },
    solution: spec(
      {
        Student: ['id*', 'name', 'email'],
        Teacher: ['id*', 'name'],
        Course: ['id*', 'title', 'teacher_id>Teacher'],
        Enrollment: ['student_id*>Student', 'course_id*>Course', 'grade'],
      },
      ['Teacher ||--o{ Course', 'Student ||--o{ Enrollment', 'Course ||--o{ Enrollment'],
    ),
    hints: [
      'Delete `GradeSheet` with the ✕ in its header (or select it and press Delete).',
      'Four tables, three lines. The grade belongs to a student in a course: it lives on `Enrollment`.',
    ],
  },
  {
    id: 46,
    world: W,
    title: 'Timetable in UML',
    concept: 'UML schema',
    scenario:
      'A school timetable, specified in UML. Each **lesson** (`id`, `starts_at`) has:\n\n`Teacher [1] ——— [0..*] Lesson`\n`Subject [1] ——— [0..*] Lesson`\n`Classroom [1] ——— [0..*] Lesson`\n\nTeachers, subjects and classrooms each have an `id` and a `name`.',
    tray: {
      tables: ['Classroom', 'Lesson', 'Subject', 'Teacher'],
      columns: ['classroom_id', 'id', 'name', 'starts_at', 'subject_id', 'teacher_id'],
    },
    solution: spec(
      {
        Teacher: ['id*', 'name'],
        Subject: ['id*', 'name'],
        Classroom: ['id*', 'name'],
        Lesson: ['id*', 'starts_at', 'teacher_id>Teacher', 'subject_id>Subject', 'classroom_id>Classroom'],
      },
      ['Teacher ||--o{ Lesson', 'Subject ||--o{ Lesson', 'Classroom ||--o{ Lesson'],
    ),
    uml: true,
    hints: ['`Lesson` sits in the middle with three foreign keys. Every line has `1` at the outer table and `0..*` at `Lesson`.'],
  },
  {
    id: 47,
    world: W,
    title: 'Hospital',
    concept: 'Bigger schema',
    scenario:
      'A hospital has **departments** (`id`, `name`) and **doctors** (`id`, `name`).\n\nEach doctor works in exactly one department; a department has one or more doctors. Separately, each department is headed by exactly one doctor (`head_doctor_id`), and a doctor heads zero or one department.\n\n**Patients** (`id`, `name`) have **admissions** (`id`, `admitted_on`): each admission is for exactly one patient under exactly one doctor. Patients and doctors each have zero or more admissions.',
    tray: {
      tables: ['Admission', 'Department', 'Doctor', 'Head', 'Patient'],
      columns: ['admitted_on', 'department_id', 'doctor_id', 'head_doctor_id', 'id', 'name', 'patient_id'],
    },
    solution: spec(
      {
        Department: ['id*', 'name', 'head_doctor_id>Doctor'],
        Doctor: ['id*', 'name', 'department_id>Department'],
        Patient: ['id*', 'name'],
        Admission: ['id*', 'admitted_on', 'patient_id>Patient', 'doctor_id>Doctor'],
      },
      ['Department ||--|{ Doctor', 'Doctor ||--o| Department', 'Patient ||--o{ Admission', 'Doctor ||--o{ Admission'],
    ),
    hints: [
      'Department and Doctor have two lines: “works in” (one-to-many) and “heads” (one-to-one).',
      'On the “heads” line: exactly one next to `Doctor`, zero or one next to `Department`. Its key is `Department.head_doctor_id`.',
    ],
  },
  {
    id: 48,
    world: W,
    title: 'Shop in UML',
    concept: 'UML schema',
    scenario:
      'An online shop, specified in UML:\n\n`Customer [1] ——— [0..*] Address`\n`Customer [1] ——— [0..*] Order`\n`Address [1] ——— [0..*] Order` (shipping address)\n`Order [1] ——— [1..*] OrderLine`\n`Product [1] ——— [0..*] OrderLine`\n\nCustomers: `id`, `email`. Addresses: `id`, `street`, `city`. Orders: `id`, `placed_at`. Products: `id`, `name`, `price`. Order lines: a `quantity`, keyed by order and product.',
    tray: {
      tables: ['Address', 'Customer', 'Order', 'OrderLine', 'Product'],
      columns: ['city', 'customer_id', 'email', 'id', 'name', 'order_id', 'placed_at', 'price', 'product_id', 'quantity', 'shipping_address_id', 'street'],
    },
    solution: spec(
      {
        Customer: ['id*', 'email'],
        Address: ['id*', 'street', 'city', 'customer_id>Customer'],
        Order: ['id*', 'placed_at', 'customer_id>Customer', 'shipping_address_id>Address'],
        Product: ['id*', 'name', 'price'],
        OrderLine: ['order_id*>Order', 'product_id*>Product', 'quantity'],
      },
      ['Customer ||--o{ Address', 'Customer ||--o{ Order', 'Address ||--o{ Order', 'Order ||--|{ OrderLine', 'Product ||--o{ OrderLine'],
    ),
    uml: true,
    hints: [
      'Five tables, five lines: one line per UML rule. The table with `0..*` or `1..*` beside it gets the foreign key.',
      '`Order` has two FKs: `customer_id` and `shipping_address_id`.',
    ],
  },
  {
    id: 49,
    world: W,
    title: 'Streaming service',
    concept: 'Composite foreign key',
    scenario:
      'An **account** (`id`, `email`) has one or more **profiles** (`id`, `name`); each profile belongs to exactly one account.\n\nA **show** (`id`, `title`) has one or more **episodes**. Episodes are numbered within their show, so an episode is keyed by `show_id` + `episode_number`, and has a `title`.\n\nEvery time a profile watches an episode, a **watch** row (`id`, `watched_at`) records it: exactly one profile and exactly one episode. To point at an episode, a watch needs both parts of its key: `show_id` and `episode_number`, both FKs to `Episode`. Profiles and episodes each have zero or more watches.',
    tray: {
      tables: ['Account', 'Episode', 'Profile', 'Show', 'Watch'],
      columns: ['account_id', 'email', 'episode_id', 'episode_number', 'id', 'name', 'profile_id', 'show_id', 'title', 'watched_at'],
    },
    solution: spec(
      {
        Account: ['id*', 'email'],
        Profile: ['id*', 'name', 'account_id>Account'],
        Show: ['id*', 'title'],
        Episode: ['show_id*>Show', 'episode_number*', 'title'],
        Watch: ['id*', 'watched_at', 'profile_id>Profile', 'show_id>Episode', 'episode_number>Episode'],
      },
      ['Account ||--|{ Profile', 'Show ||--|{ Episode', 'Profile ||--o{ Watch', 'Episode ||--o{ Watch'],
    ),
    hints: [
      '`Episode` is a weak entity: `show_id` (PK FK) + `episode_number` (PK).',
      'In `Watch`, `show_id` and `episode_number` both point at `Episode`, not `Show`: together they name one episode. Pick `Episode` in the menu next to `show_id`.',
    ],
  },
  {
    id: 50,
    world: W,
    title: 'The marketplace',
    concept: 'Final boss',
    scenario:
      'Build the database for a marketplace.\n\n**Users** (`id`, `email`) can open zero or one **seller** shop (`id`, `shop_name`); each seller belongs to exactly one user, stored on the seller as `user_id`.\n\nSellers list zero or more **products** (`id`, `name`, `price`); each product has exactly one seller. Products sit in exactly one **category** (`id`, `name`); categories nest (zero or one parent, zero or more children) and hold zero or more products.\n\nUsers place zero or more **orders** (`id`, `placed_at`) as the buyer (`buyer_id`). An order has one or more **order items**, each with a `quantity` and keyed by order and product; a product appears in zero or more order items. An order has zero or more **shipments** (`id`, `shipped_at`), each for exactly one order.\n\nUsers write zero or more **reviews** (`id`, `rating`, `body`) about products; each review is by exactly one user (`author_id`) about exactly one product, and a product has zero or more reviews.',
    tray: {
      tables: ['Cart', 'Category', 'Order', 'OrderItem', 'Product', 'Review', 'Seller', 'Shipment', 'User'],
      columns: [
        'author_id',
        'body',
        'buyer_id',
        'category_id',
        'email',
        'id',
        'name',
        'order_id',
        'parent_id',
        'placed_at',
        'price',
        'product_id',
        'quantity',
        'rating',
        'seller_id',
        'seller_name',
        'shipped_at',
        'shop_name',
        'user_id',
      ],
    },
    solution: spec(
      {
        User: ['id*', 'email'],
        Seller: ['id*', 'shop_name', 'user_id>User'],
        Category: ['id*', 'name', 'parent_id>Category'],
        Product: ['id*', 'name', 'price', 'seller_id>Seller', 'category_id>Category'],
        Order: ['id*', 'placed_at', 'buyer_id>User'],
        OrderItem: ['order_id*>Order', 'product_id*>Product', 'quantity'],
        Shipment: ['id*', 'shipped_at', 'order_id>Order'],
        Review: ['id*', 'rating', 'body', 'author_id>User', 'product_id>Product'],
      },
      [
        'User ||--o| Seller',
        'Seller ||--o{ Product',
        'Category |o--o{ Category',
        'Category ||--o{ Product',
        'User ||--o{ Order',
        'Order ||--|{ OrderItem',
        'Product ||--o{ OrderItem',
        'Order ||--o{ Shipment',
        'User ||--o{ Review',
        'Product ||--o{ Review',
      ],
    ),
    hints: [
      'Eight tables and ten lines. `Cart` isn’t in the story, and `seller_name` would copy what `Seller` already knows.',
      'Work outward from `Product`: seller, category (with its loop), order items, reviews. Then orders, shipments and the user links.',
    ],
  },
]
