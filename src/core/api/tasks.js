import { apiClient } from './client.js';

/**
 * GET /tasks
 * Filters are sent as query params so the same UI keeps working when a real
 * backend takes over (the mock API applies them server-side too).
 */
export async function listTasks(params = {}) {
  const { data } = await apiClient.get('/tasks', { params });
  return data;
}

/** GET /tasks/:id */
export async function getTask(taskId) {
  const { data } = await apiClient.get(`/tasks/${taskId}`);
  return data;
}

/** POST /tasks */
export async function createTask(payload) {
  const { data } = await apiClient.post('/tasks', payload);
  return data;
}

/** PUT /tasks/:id */
export async function updateTask(taskId, payload) {
  const { data } = await apiClient.put(`/tasks/${taskId}`, payload);
  return data;
}

/** PATCH /tasks/:id - partial update, used for status changes. */
export async function patchTask(taskId, payload) {
  const { data } = await apiClient.patch(`/tasks/${taskId}`, payload);
  return data;
}

/** DELETE /tasks/:id */
export async function deleteTask(taskId) {
  const { data } = await apiClient.delete(`/tasks/${taskId}`);
  return data;
}
