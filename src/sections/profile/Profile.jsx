import './profile.css';
import { useEffect, useMemo, useState } from 'react';
import { useData } from '../../core/context/DataContext.jsx';
import { useTheme } from '../../core/context/ThemeContext.jsx';
import { useToast } from '../../core/context/ToastContext.jsx';
import { resetDemoData } from '../../core/api/profile.js';
import { getApiSettings, saveApiSettings } from '../../core/api/mockBackend.js';
import { initials } from '../../core/utils/format.js';
import { errorMessage, fieldErrors } from '../../core/utils/errors.js';
import { Spinner } from '../../core/components/StateViews.jsx';

const YEARS = ['First year', 'Second year', 'Third year', 'Fourth year', 'Fifth year', 'Graduate'];

/**
 * Profile & Settings.
 * - Profile form saves with PUT /profile (loading + success/error states).
 * - Appearance switches the theme; the choice is stored on the profile and
 *   applied instantly by ThemeContext.
 * - The demo panel changes the mock API speed and failure rate so the
 *   loading and error states can be shown during the demo.
 */
export default function Profile() {
  const { profile, courses, tasks, saveProfile, reload } = useData();
  const { theme, setTheme } = useTheme();
  const toast = useToast();

  const [values, setValues] = useState({
    name: '',
    email: '',
    university: '',
    major: '',
    year: '',
    bio: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [apiSettings, setApiSettings] = useState(getApiSettings());
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setValues({
      name: profile.name || '',
      email: profile.email || '',
      university: profile.university || '',
      major: profile.major || '',
      year: profile.year || '',
      bio: profile.bio || '',
    });
  }, [profile]);

  const stats = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completed').length;
    return {
      courses: courses.length,
      tasks: tasks.length,
      completed,
      open: tasks.length - completed,
    };
  }, [courses, tasks]);

  const update = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      await saveProfile(values);
      toast.success('Profile saved.');
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error, 'Could not save the profile.'));
    } finally {
      setSaving(false);
    }
  }

  function handleThemeChange(nextTheme) {
    // ThemeContext applies the theme and saves it with PATCH /profile.
    setTheme(nextTheme);
    toast.success(`${nextTheme === 'dark' ? 'Dark' : 'Light'} theme saved.`);
  }

  function handleApiSetting(patch) {
    const next = saveApiSettings(patch);
    setApiSettings(next);
  }

  async function handleReset() {
    setResetting(true);
    try {
      await resetDemoData();
      await reload();
      toast.success('Demo data restored.');
    } catch (error) {
      toast.error(errorMessage(error, 'Could not reset the demo data.'));
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="stack">
      <header className="page-head">
        <div>
          <h2>Profile &amp; settings</h2>
          <p className="muted">Your details, appearance and demo options.</p>
        </div>
      </header>

      <section className="profile-hero">
        <span className="avatar avatar--lg">{initials(values.name || 'Student')}</span>
        <div>
          <h3>{values.name || 'Your name'}</h3>
          <p className="muted">{values.email}</p>
          <p className="muted small">
            {[values.major, values.year, values.university].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="profile-hero__stats">
          <div>
            <strong>{stats.courses}</strong>
            <span>Courses</span>
          </div>
          <div>
            <strong>{stats.open}</strong>
            <span>Open tasks</span>
          </div>
          <div>
            <strong>{stats.completed}</strong>
            <span>Completed</span>
          </div>
        </div>
      </section>

      <div className="split">
        <section className="card">
          <header className="card__header">
            <div>
              <h3>Profile information</h3>
              <p>Saved to the API with a PUT request.</p>
            </div>
          </header>

          <form className="form" onSubmit={handleSubmit} noValidate>
            <div className="form__row">
              <label className="field">
                <span className="field__label">Full name</span>
                <input
                  className={`input${errors.name ? ' input--error' : ''}`}
                  value={values.name}
                  onChange={update('name')}
                  autoComplete="name"
                />
                {errors.name && <span className="field__error">{errors.name}</span>}
              </label>

              <label className="field">
                <span className="field__label">Email</span>
                <input
                  type="email"
                  className={`input${errors.email ? ' input--error' : ''}`}
                  value={values.email}
                  onChange={update('email')}
                  autoComplete="email"
                />
                {errors.email && <span className="field__error">{errors.email}</span>}
              </label>
            </div>

            <div className="form__row">
              <label className="field">
                <span className="field__label">University</span>
                <input className="input" value={values.university} onChange={update('university')} />
              </label>

              <label className="field">
                <span className="field__label">Major</span>
                <input className="input" value={values.major} onChange={update('major')} />
              </label>
            </div>

            <label className="field">
              <span className="field__label">Academic year</span>
              <select className="input" value={values.year} onChange={update('year')}>
                <option value="">Not set</option>
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span className="field__label">
                About you <span className="field__hint">optional</span>
              </span>
              <textarea
                className="input input--textarea"
                rows={3}
                value={values.bio}
                onChange={update('bio')}
                placeholder="A short line about your studies"
              />
            </label>

            <div className="form__actions">
              <button type="submit" className="btn btn--primary" disabled={saving}>
                {saving && <Spinner size={14} />}
                Save profile
              </button>
            </div>
          </form>
        </section>

        <div className="stack">
          <section className="card">
            <header className="card__header">
              <div>
                <h3>Appearance</h3>
                <p>The theme applies immediately and is saved to your profile.</p>
              </div>
            </header>
            <div className="theme-options">
              <button
                type="button"
                className={`theme-option${theme === 'light' ? ' theme-option--active' : ''}`}
                onClick={() => handleThemeChange('light')}
                aria-pressed={theme === 'light'}
              >
                <span className="theme-option__preview theme-option__preview--light" aria-hidden="true" />
                <span>
                  <strong>Light</strong>
                  <small>Bright and clean</small>
                </span>
              </button>
              <button
                type="button"
                className={`theme-option${theme === 'dark' ? ' theme-option--active' : ''}`}
                onClick={() => handleThemeChange('dark')}
                aria-pressed={theme === 'dark'}
              >
                <span className="theme-option__preview theme-option__preview--dark" aria-hidden="true" />
                <span>
                  <strong>Dark</strong>
                  <small>Easier at night</small>
                </span>
              </button>
            </div>
          </section>

          <section className="card">
            <header className="card__header">
              <div>
                <h3>Demo API options</h3>
                <p>Slow the mock server down or fail the next load, for the demo.</p>
              </div>
            </header>

            <label className="field">
              <span className="field__label">Response speed</span>
              <select
                className="input"
                value={apiSettings.latency}
                onChange={(event) => handleApiSetting({ latency: Number(event.target.value) })}
              >
                <option value={120}>Fast (120 ms)</option>
                <option value={400}>Normal (400 ms)</option>
                <option value={1200}>Slow (1.2 s) - shows the loading states</option>
              </select>
            </label>

            <label className="field">
              <span className="field__label">Simulated failures</span>
              <select
                className="input"
                value={apiSettings.failNext > 0 ? 'next' : 'none'}
                onChange={(event) =>
                  handleApiSetting(
                    event.target.value === 'next'
                      ? { failNext: 3 }
                      : { failNext: 0 }
                  )
                }
              >
                <option value="none">None</option>
                <option value="next">Fail the next page load</option>
              </select>
              <span className="field__hint">
                Failures return HTTP 503 so the error states and retry buttons can be shown.
              </span>
            </label>

            <button type="button" className="btn btn--secondary" onClick={handleReset} disabled={resetting}>
              {resetting && <Spinner size={14} />}
              Restore demo data
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
