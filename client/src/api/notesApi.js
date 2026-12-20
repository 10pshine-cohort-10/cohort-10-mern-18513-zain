import api from './client.js';

export async function fetchNotes() {
  try {
    const response = await api.get('/api/notes');
    return response.data.notes;
  } catch (err) {
    throw err;
  }
}

export async function fetchTrashedNotes() {
  try {
    const response = await api.get('/api/notes/trash');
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

export async function restoreNoteRequest(id) {
  try {
    const response = await api.post(`/api/notes/${id}/restore`);
    return response.data.note;
  } catch (err) {
    throw err;
  }
}

export async function permanentDeleteNoteRequest(id) {
  try {
    const response = await api.delete(`/api/notes/${id}/permanent`);
    return response.data;
  } catch (err) {
    throw err;
  }
}

export async function emptyTrashRequest() {
  try {
    const response = await api.delete('/api/notes/trash');
    return response.data;
  } catch (err) {
    throw err;
  }
}
