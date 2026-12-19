import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as coursesApi from '../api/courses.js';
import * as tasksApi from '../api/tasks.js';
import * as profileApi from '../api/profile.js';

/**
 * DataContext - one place that owns the courses, tasks and profile.
 *
 * Every page reads from here, so a change made on one screen (adding a course,
 * changing a task status) is immediately visible on all the others. That is
 * the "data consistency after operations" requirement.
 *
 * Loading and error state for the initial load also live here; the layout
 * renders the spinner / retry screen from it.
 */
const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [courses, setCourses] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const [courseList, taskList, profileData] = await Promise.all([
        coursesApi.listCourses(),
        tasksApi.listTasks(),
        profileApi.getProfile(),
      ]);
      setCourses(courseList);
      setTasks(taskList);
      setProfile(profileData);
      setStatus('ready');
    } catch (requestError) {
      setError(requestError);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  /* ----------------------------- courses ----------------------------- */

  const addCourse = useCallback(async (payload) => {
    const created = await coursesApi.createCourse(payload);
    setCourses((previous) => [...previous, created].sort((a, b) => a.code.localeCompare(b.code)));
    return created;
  }, []);

  const editCourse = useCallback(async (courseId, payload) => {
    const updated = await coursesApi.updateCourse(courseId, payload);
    setCourses((previous) => previous.map((course) => (course.id === updated.id ? updated : course)));
    return updated;
  }, []);

  const removeCourse = useCallback(async (courseId) => {
    const result = await coursesApi.deleteCourse(courseId);
    setCourses((previous) => previous.filter((course) => course.id !== courseId));
    // The API deletes the course's tasks too, so keep the local copy in sync.
    setTasks((previous) => previous.filter((task) => task.courseId !== courseId));
    return result;
  }, []);

  /* ------------------------------ tasks ------------------------------ */

  const addTask = useCallback(async (payload) => {
    const created = await tasksApi.createTask(payload);
    setTasks((previous) => [created, ...previous]);
    return created;
  }, []);

  const editTask = useCallback(async (taskId, payload) => {
    const updated = await tasksApi.updateTask(taskId, payload);
    setTasks((previous) => previous.map((task) => (task.id === updated.id ? updated : task)));
    return updated;
  }, []);

  const changeTaskStatus = useCallback(async (taskId, status) => {
    const updated = await tasksApi.patchTask(taskId, { status });
    setTasks((previous) => previous.map((task) => (task.id === updated.id ? updated : task)));
    return updated;
  }, []);

  const removeTask = useCallback(async (taskId) => {
    await tasksApi.deleteTask(taskId);
    setTasks((previous) => previous.filter((task) => task.id !== taskId));
  }, []);

  /* ----------------------------- profile ----------------------------- */

  const saveProfile = useCallback(async (payload) => {
    const updated = await profileApi.updateProfile(payload);
    setProfile(updated);
    return updated;
  }, []);

  const coursesById = useMemo(
    () => Object.fromEntries(courses.map((course) => [course.id, course])),
    [courses]
  );

  const value = useMemo(
    () => ({
      courses,
      tasks,
      profile,
      coursesById,
      status,
      error,
      reload: load,
      addCourse,
      editCourse,
      removeCourse,
      addTask,
      editTask,
      changeTaskStatus,
      removeTask,
      saveProfile,
    }),
    [
      courses,
      tasks,
      profile,
      coursesById,
      status,
      error,
      load,
      addCourse,
      editCourse,
      removeCourse,
      addTask,
      editTask,
      changeTaskStatus,
      removeTask,
      saveProfile,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData must be used inside <DataProvider>');
  return context;
}
