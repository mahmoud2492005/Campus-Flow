import { Route, Routes } from 'react-router-dom';
import Layout from './core/components/Layout.jsx';
import NotFound from './core/components/NotFound.jsx';
import Dashboard from './sections/dashboard/Dashboard.jsx';
import Courses from './sections/courses/Courses.jsx';
import CourseDetails from './sections/courses/CourseDetails.jsx';
import Tasks from './sections/tasks/Tasks.jsx';
import TaskDetails from './sections/tasks/TaskDetails.jsx';
import Profile from './sections/profile/Profile.jsx';

/**
 * Application routes.
 *
 * Every main section has its own route, the course and task details use
 * dynamic params, and any unknown URL falls through to the Not Found page.
 */
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:courseId" element={<CourseDetails />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="tasks/:taskId" element={<TaskDetails />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
