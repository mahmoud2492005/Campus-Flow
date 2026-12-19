import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/format.js';

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge--status badge--${status}`}>
      <span className="badge__dot" aria-hidden="true" />
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge--priority badge--priority-${priority}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  );
}

/** Small course label: coloured dot + course code. */
export function CourseChip({ course }) {
  if (!course) return <span className="chip chip--muted">No course</span>;
  return (
    <span className="chip">
      <span className={`chip__dot chip__dot--${course.color || 'indigo'}`} aria-hidden="true" />
      {course.code}
    </span>
  );
}
