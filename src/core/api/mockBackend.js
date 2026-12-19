/**
 * A tiny in-browser REST API.
 *
 * The project is a front-end only assignment, so there is no server to talk
 * to. Instead of hard-coding data inside components, every request still goes
 * through Axios: we register a custom Axios adapter that behaves like a REST
 * backend (routes, status codes, validation errors, latency, occasional
 * failures) and persists to localStorage.
 *
 * Why this shape matters for the assignment:
 *  - the components call real axios methods (get/post/put/patch/delete),
 *  - they receive real responses and real AxiosErrors,
 *  - loading / error / success states behave exactly like they would against
 *    a real server.
 *
 * To use a real backend later, set VITE_API_BASE_URL in a .env file; the
 * adapter is then skipped and the same calls hit that server.
 */
import { AxiosError } from 'axios';
import { buildSeedDatabase, COURSE_COLORS } from './seed.js';

const DB_KEY = 'campus-flow:db:v1';
const SETTINGS_KEY = 'campus-flow:api-settings:v1';

export const PRIORITIES = ['low', 'medium', 'high'];
export const STATUSES = ['todo', 'in-progress', 'completed'];
const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };

export const DEFAULT_API_SETTINGS = { latency: 400, failNext: 0 };

/* ------------------------------------------------------------------ */
/* storage helpers                                                     */
/* ------------------------------------------------------------------ */

function readDatabase() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch (error) {
    console.warn('[mock-api] could not read local data, reseeding.', error);
  }
  const seeded = buildSeedDatabase();
  writeDatabase(seeded);
  return seeded;
}

function writeDatabase(db) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch (error) {
    console.warn('[mock-api] could not persist data.', error);
  }
}

export function getApiSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return { ...DEFAULT_API_SETTINGS, ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return { ...DEFAULT_API_SETTINGS };
  }
}

export function saveApiSettings(patch) {
  const next = { ...getApiSettings(), ...patch };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  return next;
}

export function resetDatabase() {
  const fresh = buildSeedDatabase();
  writeDatabase(fresh);
  return fresh;
}

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function newId(prefix) {
  const random =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(16).slice(2, 10);
  return `${prefix}-${random}`;
}

function apiError(status, message, errors) {
  const error = new Error(message);
  error.isApiError = true;
  error.status = status;
  error.errors = errors;
  return error;
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function parseBody(data) {
  if (!data) return {};
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data;
}

function resolvePath(config) {
  let url = config.url || '/';
  if (config.baseURL && url.startsWith(config.baseURL)) {
    url = url.slice(config.baseURL.length);
  }
  url = url.split('?')[0];
  if (url.startsWith('/api')) url = url.slice(4);
  if (!url.startsWith('/')) url = `/${url}`;
  return url.replace(/\/+$/, '') || '/';
}

function makeAxiosError(config, status, message, errors) {
  const response = {
    data: { message, ...(errors ? { errors } : {}) },
    status,
    statusText: message,
    headers: { 'content-type': 'application/json' },
    config,
    request: {},
  };
  const error = new AxiosError(message, String(status), config, {}, response);
  error.isApiError = true;
  return error;
}

/* ------------------------------------------------------------------ */
/* validation                                                          */
/* ------------------------------------------------------------------ */

function validateCourse(payload, db, ignoreId) {
  const errors = {};
  const name = String(payload.name ?? '').trim();
  const code = String(payload.code ?? '').trim();
  const instructor = String(payload.instructor ?? '').trim();
  const description = String(payload.description ?? '').trim();

  if (name.length < 3) errors.name = 'Course name must be at least 3 characters.';
  else if (name.length > 80) errors.name = 'Course name must be 80 characters or fewer.';

  if (code.length < 2) errors.code = 'Course code is required (for example CS 341).';
  else if (code.length > 16) errors.code = 'Course code must be 16 characters or fewer.';
  else if (db.courses.some((c) => c.code.toLowerCase() === code.toLowerCase() && c.id !== ignoreId)) {
    errors.code = 'Another course already uses this code.';
  }

  if (instructor.length < 3) errors.instructor = 'Instructor name is required.';
  if (description.length > 500) errors.description = 'Description must be 500 characters or fewer.';

  return errors;
}

function validateTask(payload, db) {
  const errors = {};
  const title = String(payload.title ?? '').trim();
  const description = String(payload.description ?? '').trim();

  if (title.length < 3) errors.title = 'Task title must be at least 3 characters.';
  else if (title.length > 120) errors.title = 'Task title must be 120 characters or fewer.';

  if (!payload.courseId || !db.courses.some((c) => c.id === payload.courseId)) {
    errors.courseId = 'Choose the course this task belongs to.';
  }
  if (!payload.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(String(payload.dueDate))) {
    errors.dueDate = 'Choose a due date.';
  } else if (Number.isNaN(new Date(`${payload.dueDate}T12:00:00`).getTime())) {
    errors.dueDate = 'That date is not valid.';
  }
  if (!PRIORITIES.includes(payload.priority)) errors.priority = 'Priority must be low, medium or high.';
  if (!STATUSES.includes(payload.status)) errors.status = 'Status must be to do, in progress or completed.';
  if (description.length > 1000) errors.description = 'Description must be 1000 characters or fewer.';

  return errors;
}

/* ------------------------------------------------------------------ */
/* route handlers                                                      */
/* ------------------------------------------------------------------ */

function handleCourses(method, id, db, body) {
  if (!id) {
    if (method === 'get') {
      const courses = [...db.courses].sort((a, b) => a.code.localeCompare(b.code));
      return { status: 200, data: courses };
    }
    if (method === 'post') {
      const errors = validateCourse(body, db);
      if (Object.keys(errors).length) {
        throw apiError(422, 'Please fix the highlighted fields.', errors);
      }
      const now = new Date().toISOString();
      const course = {
        id: newId('crs'),
        name: String(body.name).trim(),
        code: String(body.code).trim().toUpperCase(),
        instructor: String(body.instructor).trim(),
        description: String(body.description ?? '').trim(),
        color: body.color || COURSE_COLORS[db.courses.length % COURSE_COLORS.length],
        createdAt: now,
        updatedAt: now,
      };
      db.courses.push(course);
      writeDatabase(db);
      return { status: 201, data: course };
    }
    throw apiError(405, `${method.toUpperCase()} is not allowed on /courses.`);
  }

  const index = db.courses.findIndex((course) => course.id === id);
  if (index === -1) throw apiError(404, 'This course no longer exists.');

  if (method === 'get') return { status: 200, data: db.courses[index] };

  if (method === 'put' || method === 'patch') {
    const merged = method === 'put' ? { ...body } : { ...db.courses[index], ...body };
    const errors = validateCourse(merged, db, id);
    if (Object.keys(errors).length) {
      throw apiError(422, 'Please fix the highlighted fields.', errors);
    }
    const updated = {
      ...db.courses[index],
      name: String(merged.name).trim(),
      code: String(merged.code).trim().toUpperCase(),
      instructor: String(merged.instructor).trim(),
      description: String(merged.description ?? '').trim(),
      color: merged.color || db.courses[index].color,
      updatedAt: new Date().toISOString(),
    };
    db.courses[index] = updated;
    writeDatabase(db);
    return { status: 200, data: updated };
  }

  if (method === 'delete') {
    const deletedTasks = db.tasks.filter((task) => task.courseId === id).length;
    db.courses.splice(index, 1);
    db.tasks = db.tasks.filter((task) => task.courseId !== id);
    writeDatabase(db);
    return { status: 200, data: { id, deletedTasks } };
  }

  throw apiError(405, `${method.toUpperCase()} is not allowed on /courses/${id}.`);
}

function sortTasks(tasks, sort, order) {
  const direction = order === 'desc' ? -1 : 1;
  const comparators = {
    dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
    priority: (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority],
    title: (a, b) => a.title.localeCompare(b.title),
    updatedAt: (a, b) => a.updatedAt.localeCompare(b.updatedAt),
  };
  const compare = comparators[sort] || comparators.dueDate;
  return [...tasks].sort((a, b) => compare(a, b) * direction);
}

function handleTasks(method, id, db, params, body) {
  if (!id) {
    if (method === 'get') {
      const query = String(params.q ?? '').trim().toLowerCase();
      const filtered = db.tasks.filter((task) => {
        if (query && !task.title.toLowerCase().includes(query)) return false;
        if (params.status && params.status !== 'all' && task.status !== params.status) return false;
        if (params.priority && params.priority !== 'all' && task.priority !== params.priority) return false;
        if (params.courseId && params.courseId !== 'all' && task.courseId !== params.courseId) return false;
        return true;
      });
      return { status: 200, data: sortTasks(filtered, params.sort, params.order) };
    }
    if (method === 'post') {
      const errors = validateTask(body, db);
      if (Object.keys(errors).length) {
        throw apiError(422, 'Please fix the highlighted fields.', errors);
      }
      const now = new Date().toISOString();
      const task = {
        id: newId('tsk'),
        title: String(body.title).trim(),
        description: String(body.description ?? '').trim(),
        courseId: body.courseId,
        dueDate: body.dueDate,
        priority: body.priority,
        status: body.status,
        createdAt: now,
        updatedAt: now,
        completedAt: body.status === 'completed' ? now : null,
      };
      db.tasks.push(task);
      writeDatabase(db);
      return { status: 201, data: task };
    }
    throw apiError(405, `${method.toUpperCase()} is not allowed on /tasks.`);
  }

  const index = db.tasks.findIndex((task) => task.id === id);
  if (index === -1) throw apiError(404, 'This task no longer exists.');

  if (method === 'get') return { status: 200, data: db.tasks[index] };

  if (method === 'put' || method === 'patch') {
    const merged = method === 'put' ? { ...body } : { ...db.tasks[index], ...body };
    const errors = validateTask(merged, db);
    if (Object.keys(errors).length) {
      throw apiError(422, 'Please fix the highlighted fields.', errors);
    }
    const now = new Date().toISOString();
    const previous = db.tasks[index];
    const updated = {
      ...previous,
      title: String(merged.title).trim(),
      description: String(merged.description ?? '').trim(),
      courseId: merged.courseId,
      dueDate: merged.dueDate,
      priority: merged.priority,
      status: merged.status,
      updatedAt: now,
      completedAt:
        merged.status === 'completed' ? previous.completedAt || now : null,
    };
    db.tasks[index] = updated;
    writeDatabase(db);
    return { status: 200, data: updated };
  }

  if (method === 'delete') {
    db.tasks.splice(index, 1);
    writeDatabase(db);
    return { status: 200, data: { id } };
  }

  throw apiError(405, `${method.toUpperCase()} is not allowed on /tasks/${id}.`);
}

function handleProfile(method, db, body) {
  if (method === 'get') return { status: 200, data: db.profile };

  if (method === 'put' || method === 'patch') {
    const errors = {};
    const name = String(body.name ?? db.profile.name).trim();
    const email = String(body.email ?? db.profile.email).trim();

    if (name.length < 2) errors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
    if (Object.keys(errors).length) {
      throw apiError(422, 'Please fix the highlighted fields.', errors);
    }

    const updated = {
      ...db.profile,
      ...body,
      name,
      email,
      preferences: { ...db.profile.preferences, ...(body.preferences || {}) },
      updatedAt: new Date().toISOString(),
    };
    db.profile = updated;
    writeDatabase(db);
    return { status: 200, data: updated };
  }

  throw apiError(405, `${method.toUpperCase()} is not allowed on /profile.`);
}

function handleRequest(method, path, params, body) {
  const segments = path.split('/').filter(Boolean);
  const resource = segments[0];
  const id = segments[1];
  const db = readDatabase();

  if (resource === 'courses') return handleCourses(method, id, db, body);
  if (resource === 'tasks') return handleTasks(method, id, db, params, body);
  if (resource === 'profile') return handleProfile(method, db, body);
  if (resource === 'demo' && id === 'reset' && method === 'post') {
    resetDatabase();
    return { status: 200, data: { message: 'Demo data restored.' } };
  }

  throw apiError(404, `No API route matches ${method.toUpperCase()} ${path}.`);
}

/* ------------------------------------------------------------------ */
/* the adapter                                                         */
/* ------------------------------------------------------------------ */

export function createMockAdapter() {
  return async function mockAdapter(config) {
    const settings = getApiSettings();
    const jitter = settings.latency * (0.65 + Math.random() * 0.7);
    await delay(Math.max(80, jitter));

    // One-shot failures: the next batch of requests fails once, then the flag
    // clears itself, so the retry button always recovers the app.
    if (settings.failNext > 0) {
      saveApiSettings({ failNext: 0 });
      throw makeAxiosError(
        config,
        503,
        'The server is temporarily unavailable. Please try again.'
      );
    }

    const method = (config.method || 'get').toLowerCase();
    const path = resolvePath(config);
    const params = config.params || {};
    const body = parseBody(config.data);

    try {
      const result = handleRequest(method, path, params, body);
      return {
        data: result.data,
        status: result.status,
        statusText: result.status === 201 ? 'Created' : 'OK',
        headers: { 'content-type': 'application/json' },
        config,
        request: {},
      };
    } catch (error) {
      if (error.isApiError) {
        throw makeAxiosError(config, error.status, error.message, error.errors);
      }
      throw error;
    }
  };
}
