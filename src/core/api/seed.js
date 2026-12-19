/**
 * Seed data for the in-browser mock API.
 *
 * The dates are generated relative to "today" so the dashboard always has
 * upcoming and overdue deadlines, no matter when the project is opened.
 */

function isoDate(offsetDays) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function isoStamp(hoursAgo) {
  return new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
}

export const COURSE_COLORS = ['indigo', 'teal', 'amber', 'rose', 'sky', 'violet'];

export function buildSeedDatabase() {
  const courses = [
    {
      id: 'crs-hci',
      name: 'Human-Computer Interaction',
      code: 'CS 341',
      instructor: 'Dr. Layla Hassan',
      description:
        'Designing, prototyping and evaluating user interfaces. Covers usability heuristics, interaction models, prototyping tools and usability testing with real users.',
      color: 'indigo',
      createdAt: isoStamp(720),
      updatedAt: isoStamp(20),
    },
    {
      id: 'crs-dsa',
      name: 'Data Structures & Algorithms',
      code: 'CS 214',
      instructor: 'Dr. Omar Fathy',
      description:
        'Core data structures (lists, trees, hash tables, graphs) and the algorithms that operate on them, with an emphasis on complexity analysis.',
      color: 'teal',
      createdAt: isoStamp(715),
      updatedAt: isoStamp(48),
    },
    {
      id: 'crs-linalg',
      name: 'Linear Algebra',
      code: 'MA 201',
      instructor: 'Dr. Salma Nabil',
      description:
        'Vector spaces, matrices, determinants, eigenvalues and eigenvectors, with applications to computer graphics and machine learning.',
      color: 'amber',
      createdAt: isoStamp(700),
      updatedAt: isoStamp(96),
    },
    {
      id: 'crs-se',
      name: 'Software Engineering',
      code: 'CS 330',
      instructor: 'Dr. Karim Adel',
      description:
        'Software process models, requirements engineering, agile planning, testing strategies and team-based project delivery.',
      color: 'rose',
      createdAt: isoStamp(690),
      updatedAt: isoStamp(6),
    },
    {
      id: 'crs-db',
      name: 'Database Systems',
      code: 'CS 322',
      instructor: 'Dr. Hany Mostafa',
      description:
        'Relational modelling, normalisation, SQL, transactions and indexing. Includes a hands-on project building a small database-backed application.',
      color: 'sky',
      createdAt: isoStamp(680),
      updatedAt: isoStamp(150),
    },
  ];

  const tasks = [
    {
      id: 'tsk-1',
      title: 'Wireframe the course planner screen',
      description:
        'Low-fidelity wireframes for the weekly planner: list view, calendar view and the empty state. Bring printed copies to the studio session.',
      courseId: 'crs-hci',
      dueDate: isoDate(-1),
      priority: 'high',
      status: 'in-progress',
      createdAt: isoStamp(96),
      updatedAt: isoStamp(3),
      completedAt: null,
    },
    {
      id: 'tsk-2',
      title: 'Run a usability test with 5 students',
      description:
        'Recruit five participants, prepare the task script and record completion times for the two core flows. Summarise findings in a short report.',
      courseId: 'crs-hci',
      dueDate: isoDate(3),
      priority: 'high',
      status: 'todo',
      createdAt: isoStamp(90),
      updatedAt: isoStamp(26),
      completedAt: null,
    },
    {
      id: 'tsk-3',
      title: 'Heuristic evaluation report',
      description:
        'Evaluate three competing student planners against Nielsen\'s ten heuristics and rank the issues by severity.',
      courseId: 'crs-hci',
      dueDate: isoDate(6),
      priority: 'medium',
      status: 'todo',
      createdAt: isoStamp(80),
      updatedAt: isoStamp(40),
      completedAt: null,
    },
    {
      id: 'tsk-4',
      title: 'Prototype the task detail panel in Figma',
      description: 'Clickable prototype that links the task list, the detail panel and the confirmation dialog.',
      courseId: 'crs-hci',
      dueDate: isoDate(1),
      priority: 'medium',
      status: 'in-progress',
      createdAt: isoStamp(70),
      updatedAt: isoStamp(9),
      completedAt: null,
    },
    {
      id: 'tsk-5',
      title: 'Implement balanced BST insert and delete',
      description: 'AVL rotations for insert, delete and rebalancing. Add unit tests for the four rotation cases.',
      courseId: 'crs-dsa',
      dueDate: isoDate(1),
      priority: 'high',
      status: 'in-progress',
      createdAt: isoStamp(60),
      updatedAt: isoStamp(2),
      completedAt: null,
    },
    {
      id: 'tsk-6',
      title: 'Practice set: graph traversal',
      description: 'BFS and DFS on directed and undirected graphs, plus two shortest-path exercises from the sheet.',
      courseId: 'crs-dsa',
      dueDate: isoDate(4),
      priority: 'medium',
      status: 'todo',
      createdAt: isoStamp(58),
      updatedAt: isoStamp(30),
      completedAt: null,
    },
    {
      id: 'tsk-7',
      title: 'Lab 6: hash tables',
      description: 'Open addressing versus chaining, measured with the supplied data set.',
      courseId: 'crs-dsa',
      dueDate: isoDate(-2),
      priority: 'medium',
      status: 'completed',
      createdAt: isoStamp(120),
      updatedAt: isoStamp(50),
      completedAt: isoStamp(50),
    },
    {
      id: 'tsk-8',
      title: 'Eigenvalues and eigenvectors problem set',
      description: 'Problems 4 to 18 from chapter 6. Show the characteristic polynomial for each matrix.',
      courseId: 'crs-linalg',
      dueDate: isoDate(2),
      priority: 'high',
      status: 'todo',
      createdAt: isoStamp(55),
      updatedAt: isoStamp(52),
      completedAt: null,
    },
    {
      id: 'tsk-9',
      title: 'Midterm revision sheet',
      description: 'One-page summary of the chapters covered before the midterm, including worked examples.',
      courseId: 'crs-linalg',
      dueDate: isoDate(8),
      priority: 'low',
      status: 'todo',
      createdAt: isoStamp(50),
      updatedAt: isoStamp(46),
      completedAt: null,
    },
    {
      id: 'tsk-10',
      title: 'Sprint 2 planning notes',
      description: 'Break the next two weeks into stories, agree on the definition of done and assign owners.',
      courseId: 'crs-se',
      dueDate: isoDate(0),
      priority: 'medium',
      status: 'in-progress',
      createdAt: isoStamp(45),
      updatedAt: isoStamp(1),
      completedAt: null,
    },
    {
      id: 'tsk-11',
      title: 'Write the SRS document v2',
      description: 'Functional and non-functional requirements for the team project, with use-case diagrams.',
      courseId: 'crs-se',
      dueDate: isoDate(5),
      priority: 'high',
      status: 'todo',
      createdAt: isoStamp(44),
      updatedAt: isoStamp(20),
      completedAt: null,
    },
    {
      id: 'tsk-12',
      title: 'Code review: authentication module',
      description: 'Review the login and session handling pull request and leave comments before the demo.',
      courseId: 'crs-se',
      dueDate: isoDate(-1),
      priority: 'medium',
      status: 'completed',
      createdAt: isoStamp(100),
      updatedAt: isoStamp(24),
      completedAt: isoStamp(24),
    },
    {
      id: 'tsk-13',
      title: 'Normalise the ER diagram to 3NF',
      description: 'Split the order table, remove the transitive dependency and document each normal form step.',
      courseId: 'crs-db',
      dueDate: isoDate(7),
      priority: 'medium',
      status: 'todo',
      createdAt: isoStamp(40),
      updatedAt: isoStamp(36),
      completedAt: null,
    },
    {
      id: 'tsk-14',
      title: 'SQL joins practice quiz',
      description: 'Complete the online quiz on inner, left and self joins.',
      courseId: 'crs-db',
      dueDate: isoDate(-4),
      priority: 'low',
      status: 'completed',
      createdAt: isoStamp(160),
      updatedAt: isoStamp(110),
      completedAt: isoStamp(110),
    },
    {
      id: 'tsk-15',
      title: 'Team meeting minutes (November)',
      description: 'Share the decisions from the November team meeting with the group.',
      courseId: 'crs-se',
      dueDate: isoDate(-6),
      priority: 'low',
      status: 'completed',
      createdAt: isoStamp(180),
      updatedAt: isoStamp(140),
      completedAt: isoStamp(140),
    },
  ];

  const profile = {
    id: 'usr-1',
    name: 'Mahmoud Galal',
    email: 'mahmoud.galal@student.example.edu',
    university: 'Cairo University',
    major: 'Computer Science',
    year: 'Third year',
    bio: 'Computer science student. I like front-end work, interface design and making study plans that I actually follow.',
    preferences: {
      theme: 'light',
    },
    updatedAt: isoStamp(200),
  };

  return { version: 1, courses, tasks, profile };
}
