import { apiClient } from './client.js';

/** GET /courses - all courses. */
export async function listCourses() {
  const { data } = await apiClient.get('/courses');
  return data;
}

/** GET /courses/:id - one course (used by the details route). */
export async function getCourse(courseId) {
  const { data } = await apiClient.get(`/courses/${courseId}`);
  return data;
}

/** POST /courses */
export async function createCourse(payload) {
  const { data } = await apiClient.post('/courses', payload);
  return data;
}

/** PUT /courses/:id */
export async function updateCourse(courseId, payload) {
  const { data } = await apiClient.put(`/courses/${courseId}`, payload);
  return data;
}

/** DELETE /courses/:id */
export async function deleteCourse(courseId) {
  const { data } = await apiClient.delete(`/courses/${courseId}`);
  return data;
}
