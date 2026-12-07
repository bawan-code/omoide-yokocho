import {
  angleDifference,
  bearingDegrees,
  compassDirection,
  distanceMeters,
  formatDistance,
  normalizeDegrees,
} from './geo';

const ZURICH_HB = { latitude: 47.3779, longitude: 8.5403 };
const BERN = { latitude: 46.949, longitude: 7.4385 };

describe('geo', () => {
  it('calculates distances with the Haversine formula', () => {
    expect(distanceMeters(ZURICH_HB, ZURICH_HB)).toBe(0);
    // Zürich HB → Bern is about 96 km in a straight line
    expect(distanceMeters(ZURICH_HB, BERN)).toBeCloseTo(95_984, -1);
    // 0.001° latitude is about 111 m
    expect(distanceMeters({ latitude: 47, longitude: 8 }, { latitude: 47.001, longitude: 8 })).toBeCloseTo(111.2, 1);
  });

  it('calculates the bearing in degrees from north', () => {
    const start = { latitude: 47, longitude: 8 };
    expect(bearingDegrees(start, { latitude: 47.01, longitude: 8 })).toBeCloseTo(0, 5);
    expect(bearingDegrees(start, { latitude: 47, longitude: 8.01 })).toBeCloseTo(90, 1);
    expect(bearingDegrees(start, { latitude: 46.99, longitude: 8 })).toBeCloseTo(180, 5);
    expect(bearingDegrees(start, { latitude: 47, longitude: 7.99 })).toBeCloseTo(270, 1);
    // Bern lies south-west of Zürich
    expect(bearingDegrees(ZURICH_HB, BERN)).toBeCloseTo(240.6, 1);
  });

  it('normalizes angles and finds the shortest difference', () => {
    expect(normalizeDegrees(-90)).toBe(270);
    expect(normalizeDegrees(720)).toBe(0);
    expect(angleDifference(350, 10)).toBe(20);
    expect(angleDifference(10, 350)).toBe(-20);
    expect(angleDifference(0, 180)).toBe(180);
  });

  it('formats distances and directions', () => {
    expect(formatDistance(18.4)).toBe('18 m');
    expect(formatDistance(1234)).toBe('1.2 km');
    expect(formatDistance(95_984)).toBe('96 km');
    expect(compassDirection(0)).toBe('N');
    expect(compassDirection(30)).toBe('NO');
    expect(compassDirection(240)).toBe('SW');
    expect(compassDirection(355)).toBe('N');
  });
});
