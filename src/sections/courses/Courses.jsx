import './courses.css';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../core/context/DataContext.jsx';
import { useToast } from '../../core/context/ToastContext.jsx';
import Modal from '../../core/components/Modal.jsx';
import CourseForm from './CourseForm.jsx';
import ConfirmDialog from '../../core/components/ConfirmDialog.jsx';
import { EmptyState } from '../../core/components/StateViews.jsx';

/**
 * Courses - the course list with add / edit / delete.
 * Deleting asks for confirmation in the portalled ConfirmDialog, and the
 * course's tasks are removed with it (the API does that, the context mirrors it).
 */
export default function Courses() {
  const { courses, tasks, addCourse, editCourse, removeCourse } = useData();
  const toast = useToast();

  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const counts = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      if (!map[task.courseId]) map[task.courseId] = { total: 0, completed: 0 };
      map[task.courseId].total += 1;
      if (task.status === 'completed') map[task.courseId].completed += 1;
    });
    return map;
  }, [tasks]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    if (!search) return courses;
    return courses.filter((course) =>
      [course.name, course.code, course.instructor].join(' ').toLowerCase().includes(search)
    );
  }, [courses, query]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(course) {
    setEditing(course);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const result = await removeCourse(deleting.id);
      toast.success(
        result.deletedTasks
          ? `"${deleting.name}" and ${result.deletedTasks} task(s) deleted.`
          : `"${deleting.name}" deleted.`
      );
      setDeleting(null);
    } catch (error) {
      toast.error(error?.friendlyMessage || 'Could not delete the course.');
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h2>Your courses</h2>
          <p className="muted">
            {courses.length} {courses.length === 1 ? 'course' : 'courses'} this term. Open a course to see its tasks.
          </p>
        </div>
        <div className="page-head__actions">
          <label className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search courses"
              aria-label="Search courses"
            />
          </label>
          <button type="button" className="btn btn--primary" onClick={openCreate}>
            + Add course
          </button>
        </div>
      </header>

      {courses.length === 0 ? (
        <EmptyState
          title="No courses yet"
          message="Add your first course to start tracking its tasks and deadlines."
          action={
            <button type="button" className="btn btn--primary" onClick={openCreate}>
              Add your first course
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No courses match your search"
          message={`Nothing found for "${query}". Try a different name, code or instructor.`}
          action={
            <button type="button" className="btn btn--secondary" onClick={() => setQuery('')}>
              Clear search
            </button>
          }
        />
      ) : (
        <div className="course-grid">
          {filtered.map((course) => {
            const stat = counts[course.id] || { total: 0, completed: 0 };
            const percent = stat.total ? Math.round((stat.completed / stat.total) * 100) : 0;
            return (
              <article key={course.id} className={`course-card course-card--${course.color || 'indigo'}`}>
                <div className="course-card__top">
                  <span className="chip chip--code">{course.code}</span>
                  <div className="course-card__tools">
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => openEdit(course)}
                      aria-label={`Edit ${course.name}`}
                      title="Edit course"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 20h4l10-10-4-4L4 16Z" />
                        <path d="m14.5 5.5 4 4" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="icon-button icon-button--danger"
                      onClick={() => setDeleting(course)}
                      aria-label={`Delete ${course.name}`}
                      title="Delete course"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13" />
                      </svg>
                    </button>
                  </div>
                </div>

                <h3 className="course-card__title">
                  <Link to={`/courses/${course.id}`}>{course.name}</Link>
                </h3>
                <p className="course-card__instructor">{course.instructor}</p>
                <p className="course-card__description">{course.description || 'No description yet.'}</p>

                <div className="course-card__footer">
                  <div className="course-card__stat">
                    <span>
                      {stat.completed}/{stat.total} tasks done
                    </span>
                    <div className="progress">
                      <div className="progress__fill" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                  <Link to={`/courses/${course.id}`} className="btn btn--ghost btn--sm">
                    Open
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={formOpen}
        title={editing ? 'Edit course' : 'Add a course'}
        description={
          editing
            ? 'Update the course information. Tasks stay linked to the course.'
            : 'Courses group your tasks and deadlines.'
        }
        onClose={() => setFormOpen(false)}
      >
        <CourseForm
          initialCourse={editing}
          onSubmit={async (values) => {
            if (editing) {
              await editCourse(editing.id, values);
              toast.success('Course updated.');
            } else {
              const created = await addCourse(values);
              toast.success(`"${created.code}" added to your courses.`);
            }
            setFormOpen(false);
          }}
          onCancel={() => setFormOpen(false)}
        />
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this course?"
        message={
          deleting
            ? `"${deleting.name}" will be removed, along with ${
                counts[deleting.id]?.total || 0
              } task(s) linked to it. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete course"
        busy={deleteBusy}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
