/** Shared labels, option lists and small date helpers. */

export const STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const SORT_OPTIONS = [
  { value: 'dueDate', label: 'Due date' },
  { value: 'priority', label: 'Priority' },
  { value: 'title', label: 'Title' },
  { value: 'updatedAt', label: 'Recently updated' },
];

export const STATUS_LABELS = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  completed: 'Completed',
};

export const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' };

const PRIORITY_RANK = { low: 1, medium: 2, high: 3 };
export const priorityRank = (priority) => PRIORITY_RANK[priority] || 0;

/** Parse a "YYYY-MM-DD" string as a local date at midday (avoids timezone drift). */
export function parseDate(dateString) {
  if (!dateString) return null;
  const [year, month, day] = String(dateString).split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function todayAtMidday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0, 0);
}

export function formatDate(dateString, options = {}) {
  const date = parseDate(dateString);
  if (!date) return 'No date';
  return date.toLocaleDateString('en-GB', {
    weekday: options.weekday ? 'short' : undefined,
    day: 'numeric',
    month: 'short',
    year: options.year ? 'numeric' : undefined,
  });
}

export function formatLongDate(date) {
  const value = date instanceof Date ? date : parseDate(date);
  if (!value) return '';
  return value.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** Whole days between today and the due date (negative = overdue). */
export function daysUntil(dateString) {
  const due = parseDate(dateString);
  if (!due) return 0;
  const diff = due.getTime() - todayAtMidday().getTime();
  return Math.round(diff / (24 * 60 * 60 * 1000));
}

export function dueLabel(dateString) {
  const days = daysUntil(dateString);
  if (days < -1) return { text: `${Math.abs(days)} days overdue`, tone: 'danger' };
  if (days === -1) return { text: '1 day overdue', tone: 'danger' };
  if (days === 0) return { text: 'Due today', tone: 'warning' };
  if (days === 1) return { text: 'Due tomorrow', tone: 'warning' };
  if (days <= 7) return { text: `Due in ${days} days`, tone: 'muted' };
  return { text: `Due in ${days} days`, tone: 'muted' };
}

export function isOverdue(task) {
  return task.status !== 'completed' && daysUntil(task.dueDate) < 0;
}

export function relativeTime(isoString) {
  if (!isoString) return '';
  const then = new Date(isoString).getTime();
  const minutes = Math.round((Date.now() - then) / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  const months = Math.round(days / 30);
  return `${months} ${months === 1 ? 'month' : 'months'} ago`;
}

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}
