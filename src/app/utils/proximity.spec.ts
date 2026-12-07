import { notificationIdFor, vibrationFor } from './proximity';

describe('vibrationFor', () => {
  it('does not vibrate without position, on site or outside the compass range', () => {
    expect(vibrationFor(null)).toBeNull();
    expect(vibrationFor(10)).toBeNull();
    expect(vibrationFor(25)).toBeNull();
    expect(vibrationFor(501)).toBeNull();
  });

  it('vibrates more often and stronger the closer the note is', () => {
    const far = vibrationFor(480)!;
    const middle = vibrationFor(260)!;
    const near = vibrationFor(30)!;

    expect(far.strength).toBe('light');
    expect(middle.strength).toBe('medium');
    expect(near.strength).toBe('heavy');

    expect(near.intervalMs).toBeLessThan(middle.intervalMs);
    expect(middle.intervalMs).toBeLessThan(far.intervalMs);
    expect(near.intervalMs).toBeGreaterThanOrEqual(400);
    expect(far.intervalMs).toBeLessThanOrEqual(3000);

    expect(near.intensity).toBeGreaterThan(far.intensity);
  });
});

describe('notificationIdFor', () => {
  it('creates a stable positive 32-bit id per note', () => {
    const id = notificationIdFor('c2b04d0d-ca3f-4c1e-9397-14b820af92f4');
    expect(id).toBe(notificationIdFor('c2b04d0d-ca3f-4c1e-9397-14b820af92f4'));
    expect(id).toBeGreaterThanOrEqual(0);
    expect(id).toBeLessThan(2 ** 31);
    expect(id).not.toBe(notificationIdFor('another-id'));
  });
});
