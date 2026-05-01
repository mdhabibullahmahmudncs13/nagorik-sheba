/**
 * Property 12: GPS Coordinates Capture
 * Validates: Requirements 9.3
 *
 * When a problem report is submitted, GPS coordinates must be valid
 * (latitude in [-90, 90], longitude in [-180, 180]) and stored accurately.
 */

import fc from 'fast-check';

// ---------------------------------------------------------------------------
// Helpers — pure coordinate validation logic extracted from the screen
// ---------------------------------------------------------------------------

interface Coordinates {
  latitude: number;
  longitude: number;
}

function isValidCoordinates(coords: Coordinates): boolean {
  return (
    typeof coords.latitude === 'number' &&
    typeof coords.longitude === 'number' &&
    coords.latitude >= -90 &&
    coords.latitude <= 90 &&
    coords.longitude >= -180 &&
    coords.longitude <= 180 &&
    !isNaN(coords.latitude) &&
    !isNaN(coords.longitude)
  );
}

function formatCoordinates(coords: Coordinates): string {
  return `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
}

function parseCoordinates(formatted: string): Coordinates {
  const [lat, lng] = formatted.split(', ').map(Number);
  return { latitude: lat, longitude: lng };
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const validLatArb = fc.double({ min: -90, max: 90, noNaN: true, noDefaultInfinity: true });
const validLngArb = fc.double({ min: -180, max: 180, noNaN: true, noDefaultInfinity: true });

const validCoordsArb = fc.record({
  latitude: validLatArb,
  longitude: validLngArb,
});

// ---------------------------------------------------------------------------
// Properties
// ---------------------------------------------------------------------------

describe('Property 12: GPS Coordinates Capture', () => {
  it('should accept any valid latitude/longitude pair', () => {
    fc.assert(
      fc.property(validCoordsArb, (coords) => {
        expect(isValidCoordinates(coords)).toBe(true);
      }),
      { numRuns: 100 }
    );
  });

  it('should reject coordinates with latitude out of range', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.double({ min: 90.001, max: 1000, noNaN: true, noDefaultInfinity: true }),
          fc.double({ min: -1000, max: -90.001, noNaN: true, noDefaultInfinity: true })
        ),
        validLngArb,
        (lat, lng) => {
          expect(isValidCoordinates({ latitude: lat, longitude: lng })).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject coordinates with longitude out of range', () => {
    fc.assert(
      fc.property(
        validLatArb,
        fc.oneof(
          fc.double({ min: 180.001, max: 1000, noNaN: true, noDefaultInfinity: true }),
          fc.double({ min: -1000, max: -180.001, noNaN: true, noDefaultInfinity: true })
        ),
        (lat, lng) => {
          expect(isValidCoordinates({ latitude: lat, longitude: lng })).toBe(false);
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should preserve coordinate precision through format/parse round trip', () => {
    fc.assert(
      fc.property(validCoordsArb, (coords) => {
        const formatted = formatCoordinates(coords);
        const parsed = parseCoordinates(formatted);
        // toFixed(6) gives 6 decimal places — precision within 0.000001 degrees
        expect(Math.abs(parsed.latitude - coords.latitude)).toBeLessThanOrEqual(0.000001);
        expect(Math.abs(parsed.longitude - coords.longitude)).toBeLessThanOrEqual(0.000001);
      }),
      { numRuns: 100 }
    );
  });

  it('should reject NaN coordinates', () => {
    expect(isValidCoordinates({ latitude: NaN, longitude: 0 })).toBe(false);
    expect(isValidCoordinates({ latitude: 0, longitude: NaN })).toBe(false);
    expect(isValidCoordinates({ latitude: NaN, longitude: NaN })).toBe(false);
  });

  it('should accept boundary values (poles and date line)', () => {
    expect(isValidCoordinates({ latitude: 90, longitude: 180 })).toBe(true);
    expect(isValidCoordinates({ latitude: -90, longitude: -180 })).toBe(true);
    expect(isValidCoordinates({ latitude: 0, longitude: 0 })).toBe(true);
  });
});
