import DOMPurify from 'dompurify';

const MAX_IMPORT_NOTES = 50;

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function buildExportData(notes) {
  return notes.map((note) => ({
    title: note.title || 'Untitled note',
    content: note.content || '',
  }));
}

export function downloadNotesFile(notes) {
  const payload = JSON.stringify(buildExportData(notes), null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement('a');
  link.href = url;
  link.download = `notio-notes-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedNotes(fileName, rawText) {
  if (!rawText || !rawText.trim()) {
    throw new Error('This file is empty.');
  }

  const lowerName = (fileName || '').toLowerCase();

  if (lowerName.endsWith('.json')) {
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      throw new Error('Could not read this file. Please choose a valid Notio export.');
    }

    const list = Array.isArray(parsed) ? parsed : [parsed];
    const validNotes = list
      .filter((item) => item && typeof item.title === 'string' && item.title.trim())
      .slice(0, MAX_IMPORT_NOTES)
      .map((item) => ({
        title: item.title.trim().slice(0, 255),
        content: DOMPurify.sanitize(typeof item.content === 'string' ? item.content : ''),
      }));

    if (validNotes.length === 0) {
      throw new Error('No valid notes found in this file.');
    }

    return validNotes;
  }

  const cleanTitle = (fileName || 'Imported note')
    .replace(/\.(txt|md)$/i, '')
    .trim()
    .slice(0, 255);

  const paragraphs = rawText
    .trim()
    .split(/\r?\n\r?\n/)
    .map((block) => `<p>${escapeHtml(block).replace(/\r?\n/g, '<br />')}</p>`)
    .join('');

  return [
    {
      title: cleanTitle || 'Imported note',
      content: DOMPurify.sanitize(paragraphs),
    },
  ];
}
