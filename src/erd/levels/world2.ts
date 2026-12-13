import { spec } from '../spec'
import type { ErdLevel } from './types'

const W = 2

export const world2: ErdLevel[] = [
  {
    id: 11,
    world: W,
    title: 'Maybe nobody',
    concept: 'Optional end',
    scenario:
      'A team tracks **tasks** and the **employees** doing them.\n\nA task may be assigned to one employee, or to **nobody yet**. An employee can have zero or more tasks.',
    tray: { tables: ['Employee', 'Task'] },
    solution: spec({ Employee: [], Task: [] }, ['Employee |o--o{ Task']),
    hints: [
      'The end next to `Employee` answers “how many employees does one task have?” Here: zero or one.',
      'Zero or one is a circle and a bar: the circle says nobody is allowed.',
    ],
  },
  {
    id: 12,
    world: W,
    title: 'One and only',
    concept: 'One-to-one',
    scenario: 'An atlas lists **countries** and their **capitals**.\n\nEach country has exactly one capital, and each capital is the capital of exactly one country.',
    tray: { tables: ['Capital', 'Country'] },
    solution: spec({ Country: [], Capital: [] }, ['Country ||--|| Capital']),
    hints: ['Both ends are “exactly one”. That’s also what a new line starts as.'],
  },
  {
    id: 13,
    world: W,
    title: 'One or none',
    concept: 'Optional one-to-one',
    scenario:
      'Some **employees** get a **company car**.\n\nAn employee has zero or one car. Each company car is assigned to exactly one employee.',
    tray: { tables: ['Car', 'Employee'] },
    solution: spec({ Employee: [], Car: [] }, ['Employee ||--o| Car']),
    hints: ['Next to `Car`: zero or one (an employee may have no car). Next to `Employee`: exactly one.'],
  },
  {
    id: 14,
    world: W,
    title: 'Many on both sides',
    concept: 'Many-to-many',
    scenario:
      'A school records which **students** take which **courses**.\n\nA student takes one or more courses. A course has zero or more students (new courses start empty).',
    tray: { tables: ['Course', 'Student'] },
    solution: spec({ Student: [], Course: [] }, ['Student }o--|{ Course']),
    hints: [
      'Both ends are “many” this time: crow’s feet on both sides.',
      'Next to `Course`: one or many (each student takes at least one). Next to `Student`: zero or many.',
    ],
  },
  {
    id: 15,
    world: W,
    title: 'Reading UML',
    concept: 'UML multiplicities',
    scenario:
      'This diagram is drawn in **UML**: each end shows a number range instead of a symbol. `1` means exactly one, `0..1` zero or one, `1..*` one or more, `0..*` zero or more.\n\nThe rule: a **doctor** has zero or more **patients**; each patient has exactly one doctor. Fix the end that’s wrong.',
    tray: { tables: ['Doctor', 'Patient'] },
    start: { tables: { Doctor: [0, 0], Patient: [360, 0] }, rels: ['Doctor ||--|| Patient'] },
    solution: spec({ Doctor: [], Patient: [] }, ['Doctor ||--o{ Patient']),
    uml: true,
    hints: ['UML labels are read the same way as crow’s feet: the label next to `Patient` says how many patients one doctor has.'],
  },
  {
    id: 16,
    world: W,
    title: 'Lockers in UML',
    concept: 'UML multiplicities',
    scenario: 'A gym rents **lockers** to **members**, drawn in UML.\n\nA locker is rented by `0..1` members at a time. A member rents `0..*` lockers.',
    tray: { tables: ['Locker', 'Member'] },
    solution: spec({ Member: [], Locker: [] }, ['Member |o--o{ Locker']),
    uml: true,
    hints: ['“A locker is rented by 0..1 members” sets the label next to `Member`.'],
  },
  {
    id: 17,
    world: W,
    title: 'Same rule, two pictures',
    concept: "Crow's foot ↔ UML",
    scenario:
      'The rules came written in UML:\n\n`Playlist [0..*] ——— [1..*] Song`\n\nDraw it in whichever notation you like. Toggling between them shows the same model.',
    tray: { tables: ['Playlist', 'Song'] },
    solution: spec({ Playlist: [], Song: [] }, ['Playlist }o--|{ Song']),
    hints: [
      'The label written next to a table is the end next to that table: `1..*` goes beside `Song`.',
      'In words: a playlist has one or more songs; a song is in zero or more playlists.',
    ],
  },
  {
    id: 18,
    world: W,
    title: 'Two rules',
    concept: 'Several relationships',
    scenario:
      'A hospital tracks its **wards**.\n\nEach **nurse** works in exactly one ward; a ward has one or more nurses. Each **patient** is in zero or one ward (outpatients have none); a ward holds zero or more patients.',
    tray: { tables: ['Nurse', 'Patient', 'Ward'] },
    solution: spec({ Ward: [], Nurse: [], Patient: [] }, ['Ward ||--|{ Nurse', 'Ward |o--o{ Patient']),
    hints: ['Two lines, both touching `Ward`. Only the patient line has an optional end next to `Ward`.'],
  },
  {
    id: 19,
    world: W,
    title: 'Film festival',
    concept: 'Mixed',
    scenario:
      'A **festival** wants a database of its films.\n\nEach **film** has exactly one **director**; a director has one or more films at the festival. A film has one or more **screenings**; each screening shows exactly one film. A film can win zero or more **awards**, and an award can go to zero or more films (ties happen).',
    tray: { tables: ['Award', 'Director', 'Festival', 'Film', 'Screening'] },
    solution: spec({ Director: [], Film: [], Screening: [], Award: [] }, ['Director ||--|{ Film', 'Film ||--|{ Screening', 'Award }o--o{ Film']),
    hints: [
      'There’s only one festival, so it doesn’t need a table.',
      'Awards and films are many-to-many: crow’s feet at both ends of that line.',
    ],
  },
  {
    id: 20,
    world: W,
    title: 'Course platform',
    concept: 'Put it together',
    scenario:
      'An online learning **platform**:\n\nEach **course** is taught by exactly one **instructor**; an instructor teaches zero or more courses. A course has one or more **lessons**, and each lesson belongs to exactly one course.\n\n**Students** enroll in zero or more courses, and a course has zero or more students. Each student has zero or one **profile**; each profile belongs to exactly one student.',
    tray: { tables: ['Course', 'Instructor', 'Lesson', 'Platform', 'Profile', 'Student'] },
    solution: spec({ Instructor: [], Course: [], Lesson: [], Student: [], Profile: [] }, [
      'Instructor ||--o{ Course',
      'Course ||--|{ Lesson',
      'Student }o--o{ Course',
      'Student ||--o| Profile',
    ]),
    hints: [
      'Five tables and four lines: one-to-many twice, one many-to-many and one optional one-to-one.',
      '`Platform` is the whole app, not a thing it stores many of.',
    ],
  },
]
