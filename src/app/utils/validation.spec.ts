import { CONTENT_MAX_LENGTH, TITLE_MAX_LENGTH, validateContent, validateTitle, validateUsername } from './validation';

describe('validation', () => {
  it('requires a title of at most 100 characters', () => {
    expect(validateTitle('')).toBe('Bitte gib einen Titel ein.');
    expect(validateTitle('   ')).toBe('Bitte gib einen Titel ein.');
    expect(validateTitle('Erster Schnee')).toBeNull();
    expect(validateTitle('a'.repeat(TITLE_MAX_LENGTH))).toBeNull();
    expect(validateTitle('a'.repeat(TITLE_MAX_LENGTH + 1))).toContain('höchstens 100');
  });

  it('allows an empty text but limits its length', () => {
    expect(validateContent('')).toBeNull();
    expect(validateContent('a'.repeat(CONTENT_MAX_LENGTH))).toBeNull();
    expect(validateContent('a'.repeat(CONTENT_MAX_LENGTH + 1))).toContain('höchstens 2000');
  });

  it('accepts only valid usernames', () => {
    expect(validateUsername('')).toBe('Bitte gib einen Benutzernamen ein.');
    expect(validateUsername('b')).toBe('Mindestens 2 Zeichen.');
    expect(validateUsername('a'.repeat(51))).toBe('Höchstens 50 Zeichen.');
    expect(validateUsername('bawan mahmud')).toContain('keine Leerzeichen');
    expect(validateUsername('bawan!')).toContain('Nur Buchstaben');
    expect(validateUsername('bawan')).toBeNull();
    expect(validateUsername('  jürg_m.2  ')).toBeNull();
  });
});
