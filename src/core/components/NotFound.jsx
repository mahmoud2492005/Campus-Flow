import { Link } from 'react-router-dom';

/** Not Found - rendered for any URL that does not match a route. */
export default function NotFound() {
  return (
    <div className="not-found">
      <span className="not-found__code">404</span>
      <h2>This page took a wrong turn</h2>
      <p className="muted">
        The page you were looking for does not exist. It may have been moved, or the link may be
        mistyped.
      </p>
      <div className="not-found__actions">
        <Link to="/" className="btn btn--primary">
          Back to dashboard
        </Link>
        <Link to="/tasks" className="btn btn--secondary">
          Go to tasks
        </Link>
      </div>
      <div className="not-found__links">
        <Link to="/courses" className="link">
          Courses
        </Link>
        <Link to="/profile" className="link">
          Profile &amp; settings
        </Link>
      </div>
    </div>
  );
}
