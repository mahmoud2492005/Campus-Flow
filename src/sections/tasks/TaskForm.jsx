import { useEffect, useRef, useState } from 'react';
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../core/utils/format.js';
import { errorMessage, fieldErrors } from '../../core/utils/errors.js';
import { Spinner } from '../../core/components/StateViews.jsx';

function emptyValues(courses, preset) {
  const today = new Date();
  today.setDate(today.getDate() + 7);
  const dueDate = today.toISOString().slice(0, 10);
  return {
    title: '',
    description: '',
    courseId: preset?.courseId || courses[0]?.id || '',
    dueDate,
    priority: 'medium',
    status: 'todo',
  };
}

function validate(values) {
  const errors = {};
  if (values.title.trim().length < 3) errors.title = 'Give the task a title of at least 3 characters.';
  if (!values.courseId) errors.courseId = 'Choose a course.';
  if (!values.dueDate) errors.dueDate = 'Choose a due date.';
  return errors;
}

/**
 * TaskForm - shared by "Add task" and "Edit task".
 * Focuses the title input with useRef when the modal opens (bonus B).
 */
export default function TaskForm({ courses, initialTask, preset, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    ...emptyValues(courses, preset),
    ...(initialTask
      ? {
          title: initialTask.title,
          description: initialTask.description || '',
          courseId: initialTask.courseId,
          dueDate: initialTask.dueDate,
          priority: initialTask.priority,
          status: initialTask.status,
        }
      : {}),
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => titleRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, []);

  const update = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const pick = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    const clientErrors = validate(values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await onSubmit({
        title: values.title.trim(),
        description: values.description.trim(),
        courseId: values.courseId,
        dueDate: values.dueDate,
        priority: values.priority,
        status: values.status,
      });
    } catch (error) {
      setErrors(fieldErrors(error));
      setFormError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      {formError && <p className="form__alert">{formError}</p>}

      <label className="field">
        <span className="field__label">Task title</span>
        <input
          ref={titleRef}
          className={`input${errors.title ? ' input--error' : ''}`}
          value={values.title}
          onChange={update('title')}
          placeholder="Finish the usability test report"
          autoComplete="off"
        />
        {errors.title && <span className="field__error">{errors.title}</span>}
      </label>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Course</span>
          <select
            className={`input${errors.courseId ? ' input--error' : ''}`}
            value={values.courseId}
            onChange={update('courseId')}
          >
            <option value="">Choose a course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} - {course.name}
              </option>
            ))}
          </select>
          {errors.courseId && <span className="field__error">{errors.courseId}</span>}
        </label>

        <label className="field">
          <span className="field__label">Due date</span>
          <input
            type="date"
            className={`input${errors.dueDate ? ' input--error' : ''}`}
            value={values.dueDate}
            onChange={update('dueDate')}
          />
          {errors.dueDate && <span className="field__error">{errors.dueDate}</span>}
        </label>
      </div>

      <div className="form__row">
        <fieldset className="field field--group">
          <legend className="field__label">Priority</legend>
          <div className="segmented">
            {PRIORITY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`segmented__item${values.priority === option.value ? ' segmented__item--active' : ''}`}
                onClick={() => pick('priority', option.value)}
                aria-pressed={values.priority === option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field field--group">
          <legend className="field__label">Status</legend>
          <div className="segmented">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={`segmented__item${values.status === option.value ? ' segmented__item--active' : ''}`}
                onClick={() => pick('status', option.value)}
                aria-pressed={values.status === option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <label className="field">
        <span className="field__label">
          Description <span className="field__hint">optional</span>
        </span>
        <textarea
          className={`input input--textarea${errors.description ? ' input--error' : ''}`}
          value={values.description}
          onChange={update('description')}
          rows={4}
          placeholder="What exactly needs to be done?"
        />
        {errors.description && <span className="field__error">{errors.description}</span>}
      </label>

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting && <Spinner size={14} />}
          {initialTask ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  );
}
