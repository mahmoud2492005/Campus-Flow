import './courses.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getCourse } from '../../core/api/courses.js';
import { useData } from '../../core/context/DataContext.jsx';
import { useToast } from '../../core/context/ToastContext.jsx';
import Modal from '../../core/components/Modal.jsx';
import CourseForm from './CourseForm.jsx';
import TaskForm from '../tasks/TaskForm.jsx';
import ConfirmDialog from '../../core/components/ConfirmDialog.jsx';
import { PriorityBadge, StatusBadge } from '../../core/components/Badges.jsx';
import { ErrorState, PageLoader } from '../../core/components/StateViews.jsx';
import { dueLabel, formatDate, relativeTime, STATUS_OPTIONS } from '../../core/utils/format.js';
import { errorMessage, errorStatus } from '../../core/utils/errors.js';

/**
 * CourseDetails - the dynamic route /courses/:courseId.
 * It fetches the single course from the API (GET /courses/:id) so the page has
 * its own loading and error state, then lists the tasks linked to it.
 */
export default function CourseDetails() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { tasks, courses, editCourse, removeCourse, changeTaskStatus, addTask } = useData();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const [taskOpen, setTaskOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [statusBusyId, setStatusBusyId] = useState(null);

  const loadCourse = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await getCourse(courseId);
      setCourse(data);
    } catch (error) {
      setLoadError(error);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    loadCourse();
  }, [loadCourse]);

  const courseTasks = useMemo(
    () => tasks.filter((task) => task.courseId === courseId).sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks, courseId]
  );

  const stats = useMemo(() => {
    const completed = courseTasks.filter((task) => task.status === 'completed').length;
    return {
      total: courseTasks.length,
      completed,
      open: courseTasks.length - completed,
      percent: courseTasks.length ? Math.round((completed / courseTasks.length) * 100) : 0,
    };
  }, [courseTasks]);

  async function handleStatusChange(task, status) {
    setStatusBusyId(task.id);
    try {
      await changeTaskStatus(task.id, status);
      toast.success('Task status updated.');
    } catch (error) {
      toast.error(errorMessage(error, 'Could not update the status.'));
    } finally {
      setStatusBusyId(null);
    }
  }

  async function handleDelete() {
    setDeleteBusy(true);
    try {
      const result = await removeCourse(courseId);
      toast.success(
        result.deletedTasks
          ? `Course deleted with ${result.deletedTasks} task(s).`
          : 'Course deleted.'
      );
      navigate('/courses', { replace: true });
    } catch (error) {
      toast.error(errorMessage(error, 'Could not delete the course.'));
      setDeleteBusy(false);
    }
  }

  if (loading) return <PageLoader label="Loading course..." />;

  if (loadError) {
    const status = errorStatus(loadError);
    return (
      <div className="stack">
        <BackLink />
        <ErrorState
          title={status === 404 ? 'Course not found' : 'Could not load this course'}
          message={
            status === 404
              ? 'This course may have been deleted. Head back to the course list to pick another one.'
              : errorMessage(loadError)
          }
          onRetry={loadCourse}
        />
      </div>
    );
  }

  return (
    <div className="stack">
      <BackLink />

      <section className={`detail-hero detail-hero--${course.color || 'indigo'}`}>
        <div className="detail-hero__main">
          <div className="detail-hero__chips">
            <span className="chip chip--code">{course.code}</span>
            <span className="chip chip--muted">Created {relativeTime(course.createdAt)}</span>
          </div>
          <h2>{course.name}</h2>
          <p className="detail-hero__instructor">{course.instructor}</p>
          <p className="detail-hero__description">{course.description || 'No description yet.'}</p>
        </div>
        <div className="detail-hero__actions">
          <button type="button" className="btn btn--secondary" onClick={() => setEditOpen(true)}>
            Edit course
          </button>
          <button type="button" className="btn btn--danger-ghost" onClick={() => setConfirmOpen(true)}>
            Delete
          </button>
        </div>
      </section>

      <section className="stat-grid stat-grid--three">
        <div className="stat-card stat-card--indigo">
          <span className="stat-card__label">Tasks</span>
          <strong className="stat-card__value">{stats.total}</strong>
          <span className="stat-card__hint">{stats.open} still open</span>
        </div>
        <div className="stat-card stat-card--teal">
          <span className="stat-card__label">Completed</span>
          <strong className="stat-card__value">{stats.completed}</strong>
          <span className="stat-card__hint">{stats.percent}% of the course</span>
        </div>
        <div className="stat-card stat-card--amber">
          <span className="stat-card__label">Next deadline</span>
          <strong className="stat-card__value stat-card__value--text">
            {courseTasks.find((task) => task.status !== 'completed')
              ? formatDate(
                  courseTasks.find((task) => task.status !== 'completed').dueDate,
                  { weekday: true }
                )
              : 'None'}
          </strong>
          <span className="stat-card__hint">
            {courseTasks.find((task) => task.status !== 'completed')?.title || 'Everything is done'}
          </span>
        </div>
      </section>

      <section className="card">
        <header className="card__header">
          <div>
            <h3>Tasks in this course</h3>
            <p>Change a status straight from the list, or open a task for the details.</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={() => setTaskOpen(true)}>
            + Add task
          </button>
        </header>

        {courseTasks.length === 0 ? (
          <p className="muted">No tasks in this course yet. Add the first one above.</p>
        ) : (
          <ul className="task-list">
            {courseTasks.map((task) => {
              const due = dueLabel(task.dueDate);
              return (
                <li key={task.id} className="task-row">
                  <div className="task-row__main">
                    <Link to={`/tasks/${task.id}`} className="task-row__title">
                      {task.title}
                    </Link>
                    <div className="task-row__meta">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                      <span className={`due due--${due.tone}`}>{due.text}</span>
                    </div>
                  </div>
                  <select
                    className="input input--compact"
                    value={task.status}
                    disabled={statusBusyId === task.id}
                    onChange={(event) => handleStatusChange(task, event.target.value)}
                    aria-label={`Status for ${task.title}`}
                  >
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal open={editOpen} title="Edit course" onClose={() => setEditOpen(false)}>
        <CourseForm
          initialCourse={course}
          onSubmit={async (values) => {
            const updated = await editCourse(course.id, values);
            setCourse(updated);
            toast.success('Course updated.');
            setEditOpen(false);
          }}
          onCancel={() => setEditOpen(false)}
        />
      </Modal>

      <Modal
        open={taskOpen}
        title="New task"
        description={`The task will be linked to ${course.code}.`}
        onClose={() => setTaskOpen(false)}
      >
        <TaskForm
          courses={courses}
          preset={{ courseId: course.id }}
          onSubmit={async (values) => {
            const created = await addTask(values);
            toast.success(`"${created.title}" added to ${course.code}.`);
            setTaskOpen(false);
          }}
          onCancel={() => setTaskOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete this course?"
        message={`"${course.name}" will be removed, along with ${stats.total} task(s) linked to it. This cannot be undone.`}
        confirmLabel="Delete course"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

function BackLink() {
  return (
    <Link to="/courses" className="back-link">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M15 5l-7 7 7 7" />
      </svg>
      All courses
    </Link>
  );
}
