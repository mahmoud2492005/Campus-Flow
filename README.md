# Campus Flow — Student Productivity Platform

A React single-page app for organising university courses, tasks and deadlines. Built for the
Human-Computer Interaction course project (specification: *Campus Flow*, team size up to 5).

**Stack:** React 18 + Vite, React Router 6, Axios, plain CSS with a light/dark theme.
No backend, no database, no login: the data layer is a small REST API that runs in the browser,
so `npm install && npm run dev` is all it takes.

![Dashboard](docs/screenshots/01-dashboard.png)

---

## 1. Run it

You need **Node.js 18 or newer** (20 LTS is a safe choice) and nothing else.

```bash
cd campus-flow
npm install
npm run dev
```

Then open the address Vite prints, normally **http://localhost:5173** (it also opens by itself).

Other commands:

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload (this is what you demo) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serves the production build on http://localhost:4173 |

The first time the app opens it fills itself with demo data (5 courses, 15 tasks) and stores it in
the browser's `localStorage` under the key `campus-flow:db:v1`. Everything you add stays after a
refresh. **Profile & Settings → Restore demo data** puts the original data back before a demo.

> Windows: if PowerShell refuses `npm` with a message about `npm.ps1`, run `npm.cmd install` and
> `npm.cmd run dev`, or allow local scripts once with
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

---

## 2. What the app does

| Screen | Route | What is there |
| --- | --- | --- |
| Dashboard | `/` | Total courses and tasks, counts by status (To Do / In Progress / Completed), overall completion, next five deadlines, last five updated tasks, shortcuts to every section, and the full list of every course (code, instructor, tasks per course) and every task (course, due date, priority, status), each linking to its details page |
| Courses | `/courses` | Course cards with progress, search, add / edit / delete, link to details |
| Course details | `/courses/:courseId` | Course information, task statistics, the tasks of that course, add a task to the course, edit / delete the course |
| Tasks | `/tasks` | All tasks with search by title, filters (status, priority, course), sorting (due date, priority, title, last update), combined filters kept in the URL, inline status change, add / edit / delete |
| Task details | `/tasks/:taskId` | Full task information, status buttons, edit / delete, the other tasks in the same course |
| Profile & Settings | `/profile` | Edit the profile (saved with `PUT /profile`), theme preference, demo API options |
| Not Found | any unknown URL | 404 page with links back |

---

## 3. Project structure

```
campus-flow/
├─ index.html
├─ package.json
├─ vite.config.js
├─ README.md                 ← this file
├─ DEFENCE_PACK_AR.md        ← شرح المشروع بالعامية المصرية + سكربت الديمو
├─ CHECKLIST_AR.md           ← تشيك ليست الدفاع: كل بند في الورقة وإزاي تعرضه في ثواني
├─ GITHUB_STEPS.md           ← خطوات الرفع على GitHub لكل الفريق
├─ docs/screenshots/         ← صور كل شاشة (نفس الصور المستخدمة هنا)
└─ src/
   ├─ main.jsx               ← entry point: providers + router + base CSS
   ├─ App.jsx                ← all routes
   ├─ core/                  ← shared scaffold (not owned by one section)
   │  ├─ api/
   │  │  ├─ client.js        ← the Axios instance + interceptors
   │  │  ├─ mockBackend.js   ← the in-browser REST API (routes, validation, latency, errors)
   │  │  ├─ seed.js          ← demo data
   │  │  ├─ courses.js       ← GET / POST / PUT / DELETE for courses
   │  │  ├─ tasks.js         ← GET / POST / PUT / PATCH / DELETE for tasks
   │  │  └─ profile.js       ← GET / PUT / PATCH for the profile, demo reset
   │  ├─ context/
   │  │  ├─ DataContext.jsx  ← courses + tasks + profile state and all mutations
   │  │  ├─ ThemeContext.jsx ← light / dark theme
   │  │  └─ ToastContext.jsx ← success and error notifications
   │  ├─ components/
   │  │  ├─ Layout.jsx       ← sidebar, top bar, global loading / error gate
   │  │  ├─ Modal.jsx        ← reusable dialog rendered with createPortal
   │  │  ├─ ConfirmDialog.jsx← delete confirmation (portal + useRef focus)
   │  │  ├─ StateViews.jsx   ← loading skeleton, error state, empty state, spinner
   │  │  ├─ Badges.jsx       ← status badge, priority badge, course chip
   │  │  └─ NotFound.jsx     ← the 404 page
   │  ├─ utils/
   │  │  ├─ format.js        ← labels, dates, "due in 3 days", relative time
   │  │  └─ errors.js        ← turns Axios errors into readable messages
   │  └─ styles/base.css     ← design tokens, layout, buttons, cards, forms, modal, toasts
   └─ sections/              ← one folder per teammate
      ├─ dashboard/          ← Dashboard.jsx + dashboard.css
      ├─ courses/            ← Courses.jsx, CourseDetails.jsx, CourseForm.jsx + courses.css
      ├─ tasks/              ← Tasks.jsx, TaskDetails.jsx, TaskForm.jsx + tasks.css
      └─ profile/            ← Profile.jsx + profile.css
```

Every section folder holds its own page components and its own stylesheet, so a teammate can change
their section without touching anybody else's files.

---

## 4. Where each specification requirement lives

### Functional requirements

| Requirement (spec) | Where it is | How it works |
| --- | --- | --- |
| Dashboard: total courses and tasks | `sections/dashboard/Dashboard.jsx` | `stats` object built with `useMemo` from the data in `DataContext`; the same data feeds the full course list (`courses.map` + per-course task counts) and the full task list (`allTasks`), so every course and every task is on the page, not only the totals |
| Dashboard: tasks by status | `sections/dashboard/Dashboard.jsx` | `StatusBar` components for To Do / In Progress / Completed, plus the overall completion bar |
| Dashboard: upcoming deadlines | `sections/dashboard/Dashboard.jsx` | open tasks sorted by `dueDate`, first five |
| Dashboard: recently updated tasks | `sections/dashboard/Dashboard.jsx` | tasks sorted by `updatedAt`, first five |
| Dashboard: navigation to sections | `core/components/Layout.jsx` (sidebar) and the quick links in `Dashboard.jsx` | `NavLink` / `Link` from React Router |
| Courses: list | `sections/courses/Courses.jsx` | maps `courses` from context into cards, shows tasks done per course |
| Courses: add / edit / delete | `sections/courses/Courses.jsx` + `CourseForm.jsx` | `Modal` + form → `POST /courses`, `PUT /courses/:id`, `DELETE /courses/:id` through `DataContext` |
| Courses: details page | `sections/courses/CourseDetails.jsx` | dynamic route `/courses/:courseId`, fetches `GET /courses/:id` |
| Courses: tasks of a course | `sections/courses/CourseDetails.jsx` | filters `tasks` by `courseId`, status can be changed from the list |
| Courses: name, code, instructor, description | `sections/courses/CourseForm.jsx` | four controlled inputs, validated on the client and again by the API |
| Tasks: list | `sections/tasks/Tasks.jsx` | table of tasks with course, due date, priority, status |
| Tasks: add / edit / delete | `sections/tasks/Tasks.jsx` + `TaskForm.jsx` | `POST /tasks`, `PUT /tasks/:id`, `DELETE /tasks/:id` |
| Tasks: details page | `sections/tasks/TaskDetails.jsx` | dynamic route `/tasks/:taskId`, fetches `GET /tasks/:id` |
| Tasks: update status | `TaskDetails.jsx` (status buttons) and `Tasks.jsx` / `CourseDetails.jsx` (select in the row) | `PATCH /tasks/:id` with `{ status }` |
| Tasks: title, description, course, due date, priority, status | `sections/tasks/TaskForm.jsx` | every field is a controlled input, priority and status are segmented buttons |
| Search by title | `sections/tasks/Tasks.jsx` | search box writes `?q=` in the URL, `useMemo` filters by title |
| Filter by status / priority / course | `sections/tasks/Tasks.jsx` | three selects writing `?status=`, `?priority=`, `?course=` |
| Sort by due date or priority | `sections/tasks/Tasks.jsx` | `?sort=` and `?order=` with a comparator map |
| Combining filters | `sections/tasks/Tasks.jsx` | all conditions are applied in one `filter()` inside the same `useMemo`; the header shows how many filters are active |
| Profile: display and edit | `sections/profile/Profile.jsx` | controlled form → `PUT /profile` |
| Preferences: theme | `sections/profile/Profile.jsx` + `core/context/ThemeContext.jsx` + `core/styles/base.css` | theme is saved on the profile, cached in `localStorage`, applied as `<html data-theme="dark">` |

### Technical requirements

| Requirement (spec) | Where it is | How it works |
| --- | --- | --- |
| React fundamentals (components, props, state, lists, keys, conditional rendering, forms) | everywhere, easiest examples: `core/components/Badges.jsx` (props), `sections/courses/Courses.jsx` (lists + keys), `sections/tasks/TaskForm.jsx` (controlled form) | small function components that receive props and render from state |
| Hooks: `useState` | every page | form values, modal open/closed, local loading flags |
| Hooks: `useEffect` | `core/context/DataContext.jsx` (initial load), `CourseDetails.jsx` / `TaskDetails.jsx` (fetch by id), `CourseForm.jsx` (autofocus) | side effects: requests, focus, listeners |
| Hooks: `useMemo` | `Dashboard.jsx`, `Tasks.jsx`, `CourseDetails.jsx`, `DataContext.jsx` | derived data (stats, filtered list, counts) without recomputing on every render |
| Hooks: `useCallback` | `DataContext.jsx`, `CourseDetails.jsx` | stable functions so effects do not loop |
| Hooks: `useContext` | `useData()`, `useTheme()`, `useToast()` in `core/context/*` | custom hooks that wrap `useContext` |
| Context (state shared by the app) | `core/context/DataContext.jsx` | one place owns courses, tasks, profile, loading and error state |
| Axios: GET | `core/api/courses.js`, `tasks.js`, `profile.js` | `apiClient.get('/courses')`, `get('/tasks', { params })`, `get('/tasks/:id')` |
| Axios: POST | `courses.js`, `tasks.js` | `apiClient.post('/courses', payload)` |
| Axios: PUT / PATCH | `courses.js`, `tasks.js`, `profile.js` | `put()` for full updates (course, task, profile), `patch()` for the task status change and for saving the theme preference |
| Axios: DELETE | `courses.js`, `tasks.js` | `apiClient.delete('/courses/:id')` |
| Loading / error / success states | `core/components/StateViews.jsx`, `core/context/ToastContext.jsx`, `Layout.jsx` | skeletons while the first load runs, error card with a retry button, green / red toasts after every action |
| Data consistency after operations | `core/context/DataContext.jsx` | after each request the response is written into the shared state, so every screen updates at once; deleting a course also removes its tasks locally (the API does the same) |
| React Router: routes for all sections | `src/App.jsx` | one `Route` per section inside a layout route |
| React Router: dynamic routes | `App.jsx` → `courses/:courseId`, `tasks/:taskId` | `useParams()` in the two details pages |
| React Router: Not Found | `App.jsx` (`path="*"`) + `core/components/NotFound.jsx` | any unknown URL renders the 404 page |

### Bonus

| Bonus (spec) | Where it is | How it works |
| --- | --- | --- |
| Reusable confirmation modal with `createPortal` | `core/components/Modal.jsx`, `core/components/ConfirmDialog.jsx` | `createPortal(..., document.body)`; used for every delete and every form dialog; Escape and backdrop click close it |
| `useRef` for automatic input focus | `sections/courses/CourseForm.jsx`, `sections/tasks/TaskForm.jsx` (first field), `core/components/ConfirmDialog.jsx` (Cancel button) | `useRef` + `useEffect` focus the field when the dialog opens; the confirm dialog focuses Cancel so Enter does not delete by accident |

---

## 5. The API layer (why the Axios calls are real)

There is no server in this assignment, but the components never touch the data directly. Every read
and write goes through Axios:

```
Component → DataContext → api/courses.js → apiClient (Axios) → adapter → localStorage
```

`core/api/client.js` creates the Axios instance and attaches a **custom adapter**
(`core/api/mockBackend.js`). The adapter behaves like a small REST server: it matches the method and
URL, validates the payload, waits a realistic 300–700 ms, and answers with a real HTTP status code.
Axios therefore produces genuine `AxiosError`s with `error.response.status`, `error.response.data.errors`
and so on, and the loading / error / success handling is exactly what a real backend would need.

| Method | Route | Answers |
| --- | --- | --- |
| GET | `/courses` | 200, all courses |
| POST | `/courses` | 201 created · 422 validation errors |
| GET | `/courses/:id` | 200 · 404 when it does not exist |
| PUT | `/courses/:id` | 200 updated · 422 · 404 |
| DELETE | `/courses/:id` | 200 `{ id, deletedTasks }` (deleting a course deletes its tasks) |
| GET | `/tasks?q=&status=&priority=&courseId=&sort=&order=` | 200, filtered and sorted |
| POST | `/tasks` | 201 · 422 |
| GET | `/tasks/:id` | 200 · 404 |
| PUT / PATCH | `/tasks/:id` | 200 · 422 · 404 |
| DELETE | `/tasks/:id` | 200 |
| GET | `/profile` | 200 |
| PUT / PATCH | `/profile` | 200 · 422 |
| POST | `/demo/reset` | 200, restores the seed data |

### Switching to a real backend

Create a `.env` file in the project root:

```
VITE_API_BASE_URL=http://localhost:4000/api
```

When that variable is set, `client.js` skips the mock adapter and the same calls go to that server.
The server only has to implement the routes in the table above with the same JSON shapes.

### Showing the error states on purpose

**Profile & Settings → Demo API options** lets you slow the API down (120 ms / 400 ms / 1.2 s) and
make the next page load fail once with HTTP 503. The failure is one-shot, so the retry button
always recovers the app. That is the fastest way to demonstrate the loading
skeletons, the error card with its retry button, and the red error toasts.

---

## 6. Demo checklist (about four minutes)

1. **Dashboard** — point at the four counters, the status bars, the upcoming deadlines and the recently updated list.
2. **Add a course** — Courses → *Add course* → type a name, code and instructor → *Create course*. The new card appears and the toast confirms it.
3. **Edit and delete** — use the pencil and the bin on a card. Deleting opens the confirmation dialog (portal); press Escape or *Cancel* to show it is safe.
4. **Course details** — open a course, show the statistics and the task list, add a task from there.
5. **Tasks** — search a word, then add a status filter and a priority filter; the header shows how many filters are active, and the URL keeps them. Change a status straight from the row.
6. **Task details** — open a task, press the status buttons, then edit and delete.
7. **Profile** — change a field and save; switch the theme; then *Restore demo data* to reset.
8. **Error state** — *Simulated failures → Fail the next page load*, reload the dashboard, show the error card, then press *Try again* to recover.
9. **Not found** — type any wrong URL, for example `/hello`, and show the 404 page.

---

## 7. Team areas

| Area | Owns | Spec parts covered |
| --- | --- | --- |
| A — Dashboard | `src/sections/dashboard/` | totals, statistics by status, upcoming deadlines, recently updated tasks, navigation shortcuts, full lists of all courses and all tasks |
| B — Courses | `src/sections/courses/` | course list, add / edit / delete, course details, tasks per course |
| C — Tasks | `src/sections/tasks/` | task list, add / edit / delete, task details, status update, search + filter + sort |
| D — Profile & Settings | `src/sections/profile/` | profile display and edit, theme preference, demo API options |
| Shared scaffold | `src/core/`, `src/App.jsx`, `src/main.jsx` | Axios client, mock API, contexts, layout, reusable modal and confirm dialog, styles, routes |

`GITHUB_STEPS.md` explains how each teammate commits only their own folder from their own GitHub
account, and `CHECKLIST_AR.md` maps every line of the specification to a live click path for the
defence.

---

## 8. Screenshots

All screenshots were taken from the running app (`npm run build` + `npm run preview`), light and
dark theme, desktop and mobile. They live in `docs/screenshots/`.

| File | Shows |
| --- | --- |
| `01-dashboard.png` | Dashboard: counters, status bars, upcoming deadlines, recently updated, and the full course and task lists |
| `02-courses.png` | Course cards with progress and actions |
| `03-course-form-modal.png` | Add course dialog, name field focused automatically |
| `04-course-details.png` | Course details with its tasks |
| `05-tasks.png` | Task list with search, filters, sorting |
| `06-tasks-filtered.png` | Combined filters (To Do + High) with the active filter count |
| `07-task-form-modal.png` | Task dialog with priority and status controls |
| `08-task-details.png` | Task details, status buttons, related tasks |
| `09-profile-settings.png` | Profile form, theme choice, and the Demo API options panel with the one-shot "Fail the next page load" control |
| `10-not-found.png` | 404 page |
| `11-dashboard-dark.png` | Dark theme |
| `12-mobile-tasks.png` | Tasks page on a phone-width screen |
| `13-confirm-delete-modal.png` | Confirmation dialog rendered with a portal |
| `14-error-state.png` | Error state after the simulated failure: the card and its Try again button |
| `15-error-recovered.png` | The same dashboard after Try again, with the data and numbers back |

---

## 9. If something goes wrong

| Problem | Fix |
| --- | --- |
| `npm` is not recognised | Install Node.js 18+ from nodejs.org, then open a new terminal |
| PowerShell blocks `npm.ps1` | Use `npm.cmd install`, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once |
| The page is blank after `npm run dev` | Check the terminal for the error, then make sure you are in the `campus-flow` folder (the one with `package.json`) |
| Data looks wrong or half-deleted | Profile & Settings → *Restore demo data*, or clear `campus-flow:db:v1` in the browser's Application → Local Storage |
| The details page says "not found" after deleting | That is intended: the record is gone, use the back link |
| Port 5173 is busy | Vite picks the next free port and prints it, or run `npm run dev -- --port 3000` |
