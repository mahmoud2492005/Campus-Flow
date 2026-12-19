import { apiClient } from './client.js';

/** GET /profile */
export async function getProfile() {
  const { data } = await apiClient.get('/profile');
  return data;
}

/** PUT /profile - full update from the settings form. */
export async function updateProfile(payload) {
  const { data } = await apiClient.put('/profile', payload);
  return data;
}

/** PATCH /profile - small updates such as the theme preference. */
export async function patchProfile(payload) {
  const { data } = await apiClient.patch('/profile', payload);
  return data;
}

/** POST /demo/reset - restores the seed data (handy while demoing). */
export async function resetDemoData() {
  const { data } = await apiClient.post('/demo/reset');
  return data;
}
