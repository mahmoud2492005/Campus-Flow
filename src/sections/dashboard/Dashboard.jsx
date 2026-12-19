import './dashboard.css';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../../core/context/DataContext.jsx';
import { useToast } from '../../core/context/ToastContext.jsx';
import { formatLongDate, dueLabel, daysUntil, isOverdue, relativeTime } from '../../core/utils/format.js';
import { StatusBadge, PriorityBadge, CourseChip } from '../../core/components/Badges.jsx';
import TaskForm from '../tasks/TaskForm.jsx';
import Modal from '../../core/components/Modal.jsx';

/**
 * Dashboard - totals, task statistics by status, upcoming deadlines,
 * recently updated tasks and shortcuts to every section.
 */
export default function Dashboard() {
  const { courses, tasks, profile, coursesById, addTask } = useData();
  const toast = useToast();
  const [taskModalOpen, setTaskModalOpen] = useState(false);

  const stats = useMemo(() => {
    const counts = { todo: 0, 'in-progress': 0, completed: 0 };
    tasks.forEach((task) => {
      counts[task.status] = (counts[task.status] || 0) + 1;
    });
    const overdue = tasks.filter(isOverdue).length;
    const dueThisWeek = tasks.filter(
      (task) => task.status !== 'completed' && daysUntil(task.dueDate) <= 7
    ).length;
    return {
      totalCourses: courses.length,
      totalTasks: tasks.length,
      ...counts,
      overdue,
      dueThisWeek,
      completionRate: tasks.length ? Math.round((counts.completed / tasks.length) * 100) : 0,
    };
  }, [courses, tasks]);

  const upcoming = useMemo(
    () =>
      tasks
        .filter((task) => task.status !== 'completed')
        .slice()
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        .slice(0, 5),
    [tasks]
  );

  const recent = useMemo(
    () =>
      tasks
        .slice()
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .slice(0, 5),
    [tasks]
  );

  // Task totals per course, used by the full course list below.
  const courseCounts = useMemo(() => {
    const map = {};
    tasks.forEach((task) => {
      if (!map[task.courseId]) map[task.courseId] = { total: 0, completed: 0 };
      map[task.courseId].total += 1;
      if (task.status === 'completed') map[task.courseId].completed += 1;
    });
    return map;
  }, [tasks]);

  // Every task on the page, in the same order as the upcoming list (due date first).
  const allTasks = useMemo(
    () => tasks.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks]
  );

  const firstName = (profile?.name || 'there').split(' ')[0];

  return (
    <div className="stack">
      <section className="hero">
        <div>
          <p className="hero__eyebrow">{formatLongDate(new Date())}</p>
          <h2 className="hero__title">Welcome back, {firstName}</h2>
          <p className="hero__subtitle">
            You have {stats['todo'] + stats['in-progress']} open tasks across {stats.totalCourses} courses.
            {stats.overdue > 0 ? ` ${stats.overdue} of them are overdue.` : ' Nothing is overdue.'}
          </p>
        </div>
        <div className="hero__actions">
          <button type="button" className="btn btn--primary" onClick={() => setTaskModalOpen(true)}>
            + New task
          </button>
          <Link to="/tasks" className="btn btn--secondary">
            View all tasks
          </Link>
        </div>
      </section>

      <section className="stat-grid">
        <StatCard label="Courses" value={stats.totalCourses} hint="Active this term" tone="indigo" />
        <StatCard label="Total tasks" value={stats.totalTasks} hint={`${stats.completionRate}% completed`} tone="teal" />
        <StatCard label="Due soon" value={stats.dueThisWeek} hint="Next 7 days or overdue" tone="amber" />
        <StatCard label="Overdue" value={stats.overdue} hint={stats.overdue ? 'Needs attention' : 'All clear'} tone="rose" />
      </section>

      <section className="split">
        <div className="card">
          <header className="card__header">
            <div>
              <h3>Task progress</h3>
              <p>Where your {stats.totalTasks} tasks stand right now.</p>
            </div>
            <Link to="/tasks" className="link">
              Open tasks
            </Link>
          </header>
          <div className="status-bars">
            <StatusBar label="To Do" value={stats.todo} total={stats.totalTasks} tone="todo" />
            <StatusBar label="In Progress" value={stats['in-progress']} total={stats.totalTasks} tone="progress" />
            <StatusBar label="Completed" value={stats.completed} total={stats.totalTasks} tone="done" />
          </div>
          <div className="completion">
            <div className="completion__top">
              <span>Overall completion</span>
              <strong>{stats.completionRate}%</strong>
            </div>
            <div className="status-bar__track">
              <div
                className="status-bar__fill status-bar__fill--done"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>
          </div>
        </div>

        <div className="card">
          <header className="card__header">
            <div>
              <h3>Upcoming deadlines</h3>
              <p>The next five tasks that are still open.</p>
            </div>
          </header>
          {upcoming.length === 0 ? (
            <p className="muted">Nothing open. Enjoy the quiet week.</p>
          ) : (
            <ul className="mini-list">
              {upcoming.map((task) => {
                const due = dueLabel(task.dueDate);
                return (
                  <li key={task.id}>
                    <Link to={`/tasks/${task.id}`} className="mini-list__row">
                      <div className="mini-list__main">
                        <span className="mini-list__title">{task.title}</span>
                        <span className="mini-list__meta">
                          <CourseChip course={coursesById[task.courseId]} />
                          <PriorityBadge priority={task.priority} />
                        </span>
                      </div>
                      <span className={`due due--${due.tone}`}>{due.text}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <section className="split">
        <div className="card">
          <header className="card__header">
            <div>
              <h3>Recently updated</h3>
              <p>The last five tasks you touched.</p>
            </div>
          </header>
          <ul className="mini-list">
            {recent.map((task) => (
              <li key={task.id}>
                <Link to={`/tasks/${task.id}`} className="mini-list__row">
                  <div className="mini-list__main">
                    <span className="mini-list__title">{task.title}</span>
                    <span className="mini-list__meta">
                      <StatusBadge status={task.status} />
                      <span className="muted small">updated {relativeTime(task.updatedAt)}</span>
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <header className="card__header">
            <div>
              <h3>Jump to</h3>
              <p>Every section of Campus Flow.</p>
            </div>
          </header>
          <div className="quick-nav">
            <Link to="/courses" className="quick-nav__item">
              <strong>Courses</strong>
              <span>{courses.length} courses, with tasks and progress</span>
            </Link>
            <Link to="/tasks" className="quick-nav__item">
              <strong>Tasks</strong>
              <span>Search, filter and sort everything</span>
            </Link>
            <Link to="/profile" className="quick-nav__item">
              <strong>Profile &amp; settings</strong>
              <span>{profile?.name || 'Your details'} · theme</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="card">
        <header className="card__header">
          <div>
            <h3>All courses</h3>
            <p>
              {courses.length} {courses.length === 1 ? 'course' : 'courses'} this term, with how many tasks sit in
              each one.
            </p>
          </div>
          <Link to="/courses" className="link">
            Open courses
          </Link>
        </header>
        {courses.length === 0 ? (
          <p className="muted">No courses yet. Add one from the Courses page.</p>
        ) : (
          <ul className="mini-list">
            {courses.map((course) => {
              const stat = courseCounts[course.id] || { total: 0, completed: 0 };
              return (
                <li key={course.id}>
                  <Link to={`/courses/${course.id}`} className="mini-list__row">
                    <div className="mini-list__main">
                      <span className="mini-list__title">{course.name}</span>
                      <span className="mini-list__meta">
                        <CourseChip course={course} />
                        <span className="muted small">{course.instructor}</span>
                      </span>
                    </div>
                    <span className="muted small">
                      {stat.total} {stat.total === 1 ? 'task' : 'tasks'} · {stat.completed} done
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card card--flush dash-tasks">
        <header className="card__header dash-flush-head">
          <div>
            <h3>All tasks</h3>
            <p>
              {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} across every course, earliest deadline first.
            </p>
          </div>
          <Link to="/tasks" className="link">
            Open tasks
          </Link>
        </header>
        {tasks.length === 0 ? (
          <p className="muted dash-empty">No tasks yet. Add one with the button above.</p>
        ) : (
          <ul className="task-table">
            {allTasks.map((task) => {
              const due = dueLabel(task.dueDate);
              const course = coursesById[task.courseId];
              return (
                <li key={task.id} className="task-table__row">
                  <div className="task-table__main">
                    <Link to={`/tasks/${task.id}`} className="task-table__title">
                      {task.title}
                    </Link>
                    <div className="task-table__meta">
                      <CourseChip course={course} />
                      <span className="muted small">{course?.name}</span>
                    </div>
                  </div>
                  <span className={`due due--${due.tone} task-table__due`}>{due.text}</span>
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Modal
        open={taskModalOpen}
        title="New task"
        description="Add a task and pick the course it belongs to."
        onClose={() => setTaskModalOpen(false)}
      >
        <TaskForm
          courses={courses}
          onSubmit={async (values) => {
            const created = await addTask(values);
            toast.success(`"${created.title}" added.`);
            setTaskModalOpen(false);
          }}
          onCancel={() => setTaskModalOpen(false)}
        />
      </Modal>
    </div>
  );
}

function StatCard({ label, value, hint, tone }) {
  return (
    <div className={`stat-card stat-card--${tone}`}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
      <span className="stat-card__hint">{hint}</span>
    </div>
  );
}

function StatusBar({ label, value, total, tone }) {
  const percent = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="status-bar">
      <div className="status-bar__top">
        <span className={`status-bar__label status-bar__label--${tone}`}>{label}</span>
        <span className="status-bar__value">
          {value} <span className="muted">/ {total}</span>
        </span>
      </div>
      <div className="status-bar__track">
        <div className={`status-bar__fill status-bar__fill--${tone}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
