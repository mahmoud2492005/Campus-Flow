import './tasks.css';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useData } from '../../core/context/DataContext.jsx';
import { useToast } from '../../core/context/ToastContext.jsx';
import Modal from '../../core/components/Modal.jsx';
import TaskForm from './TaskForm.jsx';
import ConfirmDialog from '../../core/components/ConfirmDialog.jsx';
import { CourseChip, PriorityBadge } from '../../core/components/Badges.jsx';
import { EmptyState } from '../../core/components/StateViews.jsx';
import {
  PRIORITY_OPTIONS,
  SORT_OPTIONS,
  STATUS_OPTIONS,
  dueLabel,
  priorityRank,
} from '../../core/utils/format.js';
import { errorMessage } from '../../core/utils/errors.js';

/**
 * Tasks - the search / filter / sort screen.
 *
 * Filters are combined (search + status + priority + course + sort) and kept
 * in the URL, so a filtered view can be linked or reloaded. Filtering runs
 * locally over the tasks already in DataContext for instant feedback; the API
 * accepts the same params (see src/api/tasks.js) for when a real backend is
 * plugged in.
 */
export default function Tasks() {
  const { tasks, courses, coursesById, addTask, editTask, removeTask, changeTaskStatus } = useData();
  const toast = useToast();
  const [params, setParams] = useSearchParams();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState(null);

  const query = params.get('q') || '';
  const status = params.get('status') || 'all';
  const priority = params.get('priority') || 'all';
  const courseId = params.get('course') || 'all';
  const sort = params.get('sort') || 'dueDate';
  const order = params.get('order') === 'desc' ? 'desc' : 'asc';

  function updateParam(key, value) {
    const next = new URLSearchParams(params);
    if (!value || value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  }

  function clearFilters() {
    const next = new URLSearchParams();
    if (sort !== 'dueDate') next.set('sort', sort);
    if (order !== 'asc') next.set('order', order);
    setParams(next, { replace: true });
  }

  const activeFilterCount = [
    query.trim() !== '',
    status !== 'all',
    priority !== 'all',
    courseId !== 'all',
  ].filter(Boolean).length;

  const visibleTasks = useMemo(() => {
    const search = query.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      if (search && !task.title.toLowerCase().includes(search)) return false;
      if (status !== 'all' && task.status !== status) return false;
      if (priority !== 'all' && task.priority !== priority) return false;
      if (courseId !== 'all' && task.courseId !== courseId) return false;
      return true;
    });

    const comparators = {
      dueDate: (a, b) => a.dueDate.localeCompare(b.dueDate),
      priority: (a, b) => priorityRank(a.priority) - priorityRank(b.priority),
      title: (a, b) => a.title.localeCompare(b.title),
      updatedAt: (a, b) => a.updatedAt.localeCompare(b.updatedAt),
    };
    const compare = comparators[sort] || comparators.dueDate;
    const direction = order === 'desc' ? -1 : 1;
    return filtered.sort((a, b) => compare(a, b) * direction);
  }, [tasks, query, status, priority, courseId, sort, order]);

  async function handleStatusChange(task, nextStatus) {
    setStatusBusyId(task.id);
    try {
      await changeTaskStatus(task.id, nextStatus);
      toast.success(`"${task.title}" moved to ${nextStatus.replace('-', ' ')}.`);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the status.'));
    } finally {
      setStatusBusyId(null);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await removeTask(deleting.id);
      toast.success(`"${deleting.title}" deleted.`);
      setDeleting(null);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete the task.'));
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h2>Tasks</h2>
          <p className="muted">
            {visibleTasks.length} of {tasks.length} tasks shown
            {activeFilterCount > 0 ? ` · ${activeFilterCount} filter(s) active` : ''}
          </p>
        </div>
        <div className="page-head__actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            + New task
          </button>
        </div>
      </header>

      <section className="card toolbar">
        <label className="search search--wide">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => updateParam('q', event.target.value)}
            placeholder="Search tasks by title"
            aria-label="Search tasks by title"
          />
        </label>

        <div className="toolbar__filters">
          <label className="field field--inline">
            <span className="field__label">Status</span>
            <select
              className="input input--compact"
              value={status}
              onChange={(event) => updateParam('status', event.target.value)}
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field field--inline">
            <span className="field__label">Priority</span>
            <select
              className="input input--compact"
              value={priority}
              onChange={(event) => updateParam('priority', event.target.value)}
            >
              <option value="all">All priorities</option>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field field--inline">
            <span className="field__label">Course</span>
            <select
              className="input input--compact"
              value={courseId}
              onChange={(event) => updateParam('course', event.target.value)}
            >
              <option value="all">All courses</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code}
                </option>
              ))}
            </select>
          </label>

          <label className="field field--inline">
            <span className="field__label">Sort by</span>
            <select
              className="input input--compact"
              value={sort}
              onChange={(event) => updateParam('sort', event.target.value)}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => updateParam('order', order === 'asc' ? 'desc' : 'asc')}
            title="Toggle sort direction"
          >
            {order === 'asc' ? 'Ascending ↑' : 'Descending ↓'}
          </button>

          {activeFilterCount > 0 && (
            <button type="button" className="btn btn--ghost btn--sm" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </section>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          message="Add a task to keep track of deadlines, or add a course first."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Add your first task
            </button>
          }
        />
      ) : visibleTasks.length === 0 ? (
        <EmptyState
          title="No tasks match these filters"
          message="Try a different search term, or clear the filters to see everything again."
          action={
            <button type="button" className="btn btn--secondary" onClick={clearFilters}>
              Clear filters
            </button>
          }
        />
      ) : (
        <section className="card card--flush">
          <ul className="task-table">
            {visibleTasks.map((task) => {
              const due = dueLabel(task.dueDate);
              return (
                <li key={task.id} className="task-table__row">
                  <div className="task-table__main">
                    <Link to={`/tasks/${task.id}`} className="task-table__title">
                      {task.title}
                    </Link>
                    <div className="task-table__meta">
                      <CourseChip course={coursesById[task.courseId]} />
                    </div>
                  </div>

                  <span className={`due due--${due.tone} task-table__due`}>{due.text}</span>
                  <PriorityBadge priority={task.priority} />

                  <select
                    className={`input input--compact task-table__status task-table__status--${task.status}`}
                    value={task.status}
                    disabled={statusBusyId === task.id}
                    onChange={(event) => handleStatusChange(task, event.target.value)}
                    aria-label={`Change status for ${task.title}`}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  <div className="task-table__actions">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => {
                        setEditing(task);
                        setFormOpen(true);
                      }}
                      aria-label={`Edit ${task.title}`}
                      title="Edit task"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 20h4l10-10-4-4L4 16Z" />
                        <path d="m14.5 5.5 4 4" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--danger"
                      onClick={() => setDeleting(task)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
                      </svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Modal
        open={formOpen}
        title={editing ? 'Edit task' : 'New task'}
        description={editing ? 'Update the task and save your changes.' : 'Add a task and pick the course it belongs to.'}
        onClose={() => setFormOpen(false)}
      >
        <TaskForm
          courses={courses}
          initialTask={editing}
          onSubmit={async (values) => {
            if (editing) {
              await editTask(editing.id, values);
              toast.success('Task updated.');
            } else {
              const created = await addTask(values);
              toast.success(`"${created.title}" created.`);
            }
            setFormOpen(false);
          }}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this task?"
        message={deleting ? `"${deleting.title}" will be removed permanently.` : ''}
        confirmLabel="Delete task"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
