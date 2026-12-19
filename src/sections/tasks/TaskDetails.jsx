import './tasks.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getTask } from '../../core/api/tasks.js';
import { useData } from '../../core/context/DataContext.jsx';
import { useToast } from '../../core/context/ToastContext.jsx';
import Modal from '../../core/components/Modal.jsx';
import TaskForm from './TaskForm.jsx';
import ConfirmDialog from '../../core/components/ConfirmDialog.jsx';
import { CourseChip, PriorityBadge, StatusBadge } from '../../core/components/Badges.jsx';
import { ErrorState, PageLoader } from '../../core/components/StateViews.jsx';
import {
  STATUS_OPTIONS,
  dueLabel,
  formatDate,
  formatLongDate,
  relativeTime,
} from '../../core/utils/format.js';
import { errorMessage, errorStatus } from '../../core/utils/errors.js';

/**
 * TaskDetails - the dynamic route /tasks/:taskId.
 * Fetches the task with GET /tasks/:id, lets the user change the status with a
 * PATCH, edit it with a PUT, or delete it.
 */
export default function TaskDetails() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { courses, coursesById, tasks, editTask, removeTask, changeTaskStatus } = useData();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getTask(taskId);
      setTask(data);
    } catch (error) {
      setLoadError(error);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    loadTask();
  }, [loadTask]);

  // Keep the page in sync when the same task changes elsewhere.
  useEffect(() => {
    const fresh = tasks.find((item) => item.id === taskId);
    if (fresh) setTask((current) => (current && current.updatedAt === fresh.updatedAt ? current : fresh));
  }, [tasks, taskId]);

  const course = task ? coursesById[task.courseId] : null;

  const related = useMemo(
    () =>
      tasks
        .filter((item) => item.courseId === task?.courseId && item.id !== task?.id)
        .slice(0, 3),
    [tasks, task]
  );

  async function handleStatus(nextStatus) {
    setStatusBusy(true);
    try {
      const updated = await changeTaskStatus(task.id, nextStatus);
      setTask(updated);
      toast.success(`Status set to ${nextStatus.replace('-', ' ')}.`);
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the status.'));
    } finally {
      setStatusBusy(false);
    }
  }

  async function handleDelete() {
    setDeleteBusy(true);
    try {
      await removeTask(task.id);
      toast.success('Task deleted.');
      navigate('/tasks', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete the task.'));
      setDeleteBusy(false);
    }
  }

  if (loading) return <PageLoader label="Loading task..." />;

  if (loadError) {
    const status = errorStatus(loadError);
    return (
      <div className="stack">
        <Link to="/tasks" className="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
          All tasks
        </Link>
        <ErrorState
          title={status === 404 ? 'Task not found' : 'Could not load this task'}
          message={
            status === 404
              ? 'This task may have been deleted. Go back to the task list to pick another one.'
              : errorMessage(loadError)
          }
          onRetry={loadTask}
        />
      </div>
    );
  }

  const due = dueLabel(task.dueDate);

  return (
    <div className="stack">
      <Link to="/tasks" className="back-link">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
        All tasks
      </Link>

      <section className="card detail-card">
        <header className="detail-card__header">
          <div>
            <div className="detail-card__chips">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              <span className={`due due--${due.tone}`}>{due.text}</span>
            </div>
            <h2>{task.title}</h2>
            <p className="muted">Updated {relativeTime(task.updatedAt)}</p>
          </div>
          <div className="detail-card__actions">
            <button type="button" className="btn btn--secondary" onClick={() => setEditOpen(true)}>
              Edit task
            </button>
            <button type="button" className="btn btn--danger-ghost" onClick={() => setConfirmOpen(true)}>
              Delete
            </button>
          </div>
        </header>

        <div className="detail-card__body">
          <div>
            <h3 className="section-title">Description</h3>
            <p className={task.description ? 'paragraph' : 'muted'}>
              {task.description || 'No description was added for this task.'}
            </p>

            <h3 className="section-title">Update status</h3>
            <div className="segmented segmented--wide">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`segmented__item${task.status === option.value ? ' segmented__item--active' : ''}`}
                  onClick={() => handleStatus(option.value)}
                  disabled={statusBusy || task.status === option.value}
                  aria-pressed={task.status === option.value}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {statusBusy && <p className="muted small">Saving status...</p>}
          </div>

          <aside className="detail-meta">
            <div className="detail-meta__row">
              <span>Course</span>
              {course ? (
                <Link to={`/courses/${course.id}`} className="link">
                  {course.code} · {course.name}
                </Link>
              ) : (
                <CourseChip course={course} />
              )}
            </div>
            <div className="detail-meta__row">
              <span>Due date</span>
              <strong>{formatLongDate(task.dueDate)}</strong>
            </div>
            <div className="detail-meta__row">
              <span>Priority</span>
              <strong>{task.priority[0].toUpperCase() + task.priority.slice(1)}</strong>
            </div>
            <div className="detail-meta__row">
              <span>Created</span>
              <strong>{formatDate(task.createdAt?.slice(0, 10), { year: true }) || '—'}</strong>
            </div>
            <div className="detail-meta__row">
              <span>Last update</span>
              <strong>{relativeTime(task.updatedAt)}</strong>
            </div>
          </aside>
        </div>
      </section>

      <section className="card">
        <header className="card__header">
          <div>
            <h3>More in {course ? course.code : 'this course'}</h3>
            <p>Other tasks that belong to the same course.</p>
          </div>
          {course && (
            <Link to={`/courses/${course.id}`} className="link">
              Open course
            </Link>
          )}
        </header>
        {related.length === 0 ? (
          <p className="muted">No other tasks in this course.</p>
        ) : (
          <ul className="mini-list">
            {related.map((item) => {
              const itemDue = dueLabel(item.dueDate);
              return (
                <li key={item.id}>
                  <Link to={`/tasks/${item.id}`} className="mini-list__row">
                    <div className="mini-list__main">
                      <span className="mini-list__title">{item.title}</span>
                      <span className="mini-list__meta">
                        <StatusBadge status={item.status} />
                        <span className={`due due--${itemDue.tone}`}>{itemDue.text}</span>
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal open={editOpen} title="Edit task" onClose={() => setEditOpen(false)}>
        <TaskForm
          courses={courses}
          initialTask={task}
          onSubmit={async (values) => {
            const updated = await editTask(task.id, values);
            setTask(updated);
            toast.success('Task updated.');
            setEditOpen(false);
          }}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this task?"
        message={`"${task.title}" will be removed permanently.`}
        confirmLabel="Delete task"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
