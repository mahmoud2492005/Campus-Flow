import { useEffect, useRef, useState } from 'react';
import { errorMessage, fieldErrors } from '../../core/utils/errors.js';
import { Spinner } from '../../core/components/StateViews.jsx';

const EMPTY = { name: '', code: '', instructor: '', description: '' };

function validate(values) {
  const errors = {};
  if (values.name.trim().length < 3) errors.name = 'Course name must be at least 3 characters.';
  if (values.code.trim().length < 2) errors.code = 'Add the course code, for example CS 341.';
  if (values.instructor.trim().length < 3) errors.instructor = 'Add the instructor name.';
  return errors;
}

/**
 * CourseForm - used for both "Add course" and "Edit course".
 * The name field is focused automatically with useRef when the modal opens
 * (bonus requirement B).
 */
export default function CourseForm({ initialCourse, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({
    ...EMPTY,
    ...(initialCourse
      ? {
          name: initialCourse.name,
          code: initialCourse.code,
          instructor: initialCourse.instructor,
          description: initialCourse.description || '',
        }
      : {}),
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const nameRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => nameRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, []);

  const update = (field) => (event) => {
    const { value } = event.target;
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
        name: values.name.trim(),
        code: values.code.trim(),
        instructor: values.instructor.trim(),
        description: values.description.trim(),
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
        <span className="field__label">Course name</span>
        <input
          ref={nameRef}
          className={`input${errors.name ? ' input--error' : ''}`}
          value={values.name}
          onChange={update('name')}
          placeholder="Human-Computer Interaction"
          autoComplete="off"
        />
        {errors.name && <span className="field__error">{errors.name}</span>}
      </label>

      <div className="form__row">
        <label className="field">
          <span className="field__label">Course code</span>
          <input
            className={`input${errors.code ? ' input--error' : ''}`}
            value={values.code}
            onChange={update('code')}
            placeholder="CS 341"
            autoComplete="off"
          />
          {errors.code && <span className="field__error">{errors.code}</span>}
        </label>

        <label className="field">
          <span className="field__label">Instructor</span>
          <input
            className={`input${errors.instructor ? ' input--error' : ''}`}
            value={values.instructor}
            onChange={update('instructor')}
            placeholder="Dr. Layla Hassan"
            autoComplete="off"
          />
          {errors.instructor && <span className="field__error">{errors.instructor}</span>}
        </label>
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
          placeholder="What does this course cover?"
        />
        {errors.description && <span className="field__error">{errors.description}</span>}
      </label>

      <div className="form__actions">
        <button type="button" className="btn btn--ghost" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting && <Spinner size={14} />}
          {initialCourse ? 'Save changes' : 'Create course'}
        </button>
      </div>
    </form>
  );
}
