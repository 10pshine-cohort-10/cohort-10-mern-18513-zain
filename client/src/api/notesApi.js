import api from './client.js';

export async function fetchNotes() {
  try {
    const response = await api.get('/api/notes');
    return response.data.notes;
  } catch (err) {
    throw err;
  }
}

export async function fetchNoteById(id) {
  try {
    const response = await api.get(`/api/notes/${id}`);
    return response.data.note;
  } catch (err) {
    throw err;
  }
}

export async function createNoteRequest(payload) {
  try {
    const response = await api.post('/api/notes', payload);
    return response.data.note;
  } catch (err) {
    throw err;
  }
}

export async function updateNoteRequest(id, payload) {
  try {
    const response = await api.put(`/api/notes/${id}`, payload);
    return response.data.note;
  } catch (err) {
    throw err;
  }
}

export async function deleteNoteRequest(id) {
  try {
    const response = await api.delete(`/api/notes/${id}`);
    return response.data;
  } catch (err) {
    throw err;
  }
}
