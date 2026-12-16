import api from './client.js';

export async function signupRequest(payload) {
  try {
    const response = await api.post('/api/auth/signup', payload);
    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function loginRequest(payload) {
  try {
    const response = await api.post('/api/auth/login', payload);
    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function logoutRequest() {
  try {
    const response = await api.post('/api/auth/logout');
    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function fetchCurrentUser() {
  try {
    const response = await api.get('/api/auth/me');
    return response.data;
  } catch (err) {
    throw err;
  }
}
