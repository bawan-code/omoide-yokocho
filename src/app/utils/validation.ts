import type { ValidatorFn } from '@angular/forms';

// Rules for the form inputs. Each function returns an error message for the user, or null if the value is valid.
// The limits match the checks in the database (supabase/schema.sql).

export const TITLE_MAX_LENGTH = 100;
export const CONTENT_MAX_LENGTH = 2000;
export const USERNAME_MIN_LENGTH = 2;
export const USERNAME_MAX_LENGTH = 50;

/** Letters (incl. umlauts), digits, dot, hyphen and underscore. No spaces. */
const USERNAME_PATTERN = /^[\p{L}\p{N}._-]+$/u;

/** Title of a note: required, at most 100 characters. */
export function validateTitle(value: string): string | null {
  const title = value.trim();
  if (!title) return 'Bitte gib einen Titel ein.';
  if (title.length > TITLE_MAX_LENGTH) return `Der Titel darf höchstens ${TITLE_MAX_LENGTH} Zeichen lang sein.`;
  return null;
}

/** Text of a note: optional, at most 2000 characters. */
export function validateContent(value: string): string | null {
  if (value.trim().length > CONTENT_MAX_LENGTH)
    return `Der Text darf höchstens ${CONTENT_MAX_LENGTH} Zeichen lang sein.`;
  return null;
}

/** Username (simulated login): required, 2–50 characters, no spaces or special characters. */
export function validateUsername(value: string): string | null {
  const username = value.trim();
  if (!username) return 'Bitte gib einen Benutzernamen ein.';
  if (username.length < USERNAME_MIN_LENGTH) return `Mindestens ${USERNAME_MIN_LENGTH} Zeichen.`;
  if (username.length > USERNAME_MAX_LENGTH) return `Höchstens ${USERNAME_MAX_LENGTH} Zeichen.`;
  if (!USERNAME_PATTERN.test(username))
    return 'Nur Buchstaben, Zahlen, Punkt, Binde- und Unterstrich, keine Leerzeichen.';
  return null;
}

/**
 * Turns one of the rules above into an Angular validator. The message is stored under the key `invalid`
 * (`control.getError('invalid')`). Ionic then marks the field red (classes `ion-invalid`, `ion-touched`).
 */
export function asValidator(validate: (value: string) => string | null): ValidatorFn {
  return (control) => {
    const message = validate(String(control.value ?? ''));
    return message ? { invalid: message } : null;
  };
}
