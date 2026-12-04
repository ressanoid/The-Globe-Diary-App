import { describe, expect, test } from 'vitest';
import {
  normalizePrivateEntry,
  toPrivateDoc,
  toPublishedDoc,
  reactionCounts,
  toDisplayPublished,
  createPseudonym,
  createReactionKey,
  PRIVATE_COLLECTION,
  PUBLISHED_COLLECTION
} from './store.js';
import { CITIES, coordsForCity, cityLabel } from './cities.js';

describe('privacy projection', () => {
  const raw = {
    ownerUid: 'uid-123',
    text: 'A private thought',
    feeling: 'Calm',
    destination: 'earth',
    city: 'Cairo, Egypt',
    timestamp: '2026-01-02T03:04:05.000Z',
    source: 'composer',
    visibility: 'published',
    createdAt: '2026-01-02T03:04:05.000Z'
  };

  test('the public projection never contains ownerUid or coordinates', () => {
    const entry = normalizePrivateEntry(raw);
    const published = toPublishedDoc(entry, 'QuietComet42');

    expect(published).not.toHaveProperty('ownerUid');
    expect(published).not.toHaveProperty('lat');
    expect(published).not.toHaveProperty('lng');
    expect(published).not.toHaveProperty('starPosition');
    expect(published).not.toHaveProperty('email');
    expect(Object.keys(published).sort()).toEqual([
      'city', 'date', 'destination', 'feeling', 'hidden', 'pseudonym', 'reactions', 'text'
    ]);
  });

  test('the private document is projected onto the rules allowlist', () => {
    const entry = normalizePrivateEntry({ ...raw, lat: 30.04, lng: 31.23 });
    const doc = toPrivateDoc(entry);

    expect(doc).not.toHaveProperty('lat');
    expect(doc).not.toHaveProperty('lng');
    expect(doc.ownerUid).toBe('uid-123');
    expect(doc.visibility).toBe('published');
    expect(Object.keys(doc).sort()).toEqual([
      'city', 'createdAt', 'destination', 'feeling', 'ownerUid', 'source',
      'text', 'timestamp', 'visibility'
    ]);
  });

  test('the display projection derives coordinates from the city only', () => {
    const display = toDisplayPublished({
      id: 'entry_1',
      pseudonym: 'QuietComet42',
      text: 'Hello',
      destination: 'earth',
      city: 'Tokyo, Japan',
      date: '2026-01-02T03:04:05.000Z',
      hidden: false,
      reactions: {}
    });

    expect(display.lat).toBeCloseTo(35.6762, 3);
    expect(display.lng).toBeCloseTo(139.6503, 3);
    expect(display).not.toHaveProperty('ownerUid');
  });

  test('reaction counts are derived from the anonymous map', () => {
    expect(reactionCounts({ a: 'warmth', b: 'warmth', c: 'strength' })).toEqual({
      notAlone: 0,
      warmth: 2,
      strength: 1
    });
    expect(reactionCounts({})).toEqual({ notAlone: 0, warmth: 0, strength: 0 });
  });

  test('reaction keys and pseudonyms stay within the rules limits', () => {
    const pseudonym = createPseudonym();
    const reactionKey = createReactionKey();
    expect(pseudonym.length).toBeGreaterThan(0);
    expect(pseudonym.length).toBeLessThanOrEqual(40);
    expect(reactionKey.length).toBeGreaterThanOrEqual(8);
    expect(reactionKey.length).toBeLessThanOrEqual(32);
  });

  test('collection names match the documented model', () => {
    expect(PRIVATE_COLLECTION).toBe('entries');
    expect(PUBLISHED_COLLECTION).toBe('publishedEntries');
  });
});

describe('city locations', () => {
  test('known cities resolve to their approximate coordinates', () => {
    const cairo = coordsForCity('Cairo, Egypt');
    expect(cairo.lat).toBeCloseTo(30.0444, 3);
    expect(cairo.lng).toBeCloseTo(31.2357, 3);
  });

  test('unknown cities are stable across calls', () => {
    const first = coordsForCity('A Tiny Village');
    const second = coordsForCity('A Tiny Village');
    expect(first).toEqual(second);
    expect(first.lat).toBeGreaterThanOrEqual(-60);
    expect(first.lat).toBeLessThanOrEqual(60);
  });

  test('labels canonicalize to the known city spelling', () => {
    expect(cityLabel('tokyo, japan')).toBe('Tokyo, Japan');
    expect(cityLabel('Somewhere New')).toBe('Somewhere New');
  });

  test('every city stays inside valid latitude and longitude ranges', () => {
    CITIES.forEach((city) => {
      expect(city.lat).toBeGreaterThanOrEqual(-90);
      expect(city.lat).toBeLessThanOrEqual(90);
      expect(city.lng).toBeGreaterThanOrEqual(-180);
      expect(city.lng).toBeLessThanOrEqual(180);
    });
  });
});
