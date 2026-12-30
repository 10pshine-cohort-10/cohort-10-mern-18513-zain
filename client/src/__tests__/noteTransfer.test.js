import { buildExportData, parseImportedNotes } from '../utils/noteTransfer.js';

describe('noteTransfer utilities', () => {
  it('builds clean export payload without internal ids', () => {
    const exported = buildExportData([
      { id: 1, title: 'Grocery', content: '<p>Apples</p>', user_id: 9 },
    ]);

    expect(exported).toEqual([{ title: 'Grocery', content: '<p>Apples</p>' }]);
  });

  it('parses and sanitizes notes from a JSON export file', () => {
    const raw = JSON.stringify([
      { title: ' Trip ', content: '<p>Pack</p><script>alert(1)</script>' },
      { title: '', content: '<p>Skipped</p>' },
    ]);

    const parsed = parseImportedNotes('backup.json', raw);

    expect(parsed).toEqual([{ title: 'Trip', content: '<p>Pack</p>' }]);
  });

  it('parses a plain text file into a single note', () => {
    const parsed = parseImportedNotes('Ideas.txt', 'First thought\n\nSecond thought');

    expect(parsed).toEqual([
      {
        title: 'Ideas',
        content: '<p>First thought</p><p>Second thought</p>',
      },
    ]);
  });

  it('throws a friendly error on invalid JSON', () => {
    expect(() => parseImportedNotes('broken.json', '{bad json')).toThrow(
      /valid Notio export/i,
    );
  });
});
