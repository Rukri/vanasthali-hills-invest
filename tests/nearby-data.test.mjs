import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('Google Maps place coordinates are retained for no more than 30 days', async () => {
  const contents = await readFile(new URL('../public/nearby-places.json', import.meta.url), 'utf8');
  const data = JSON.parse(contents);
  const checkedAt = Date.parse(`${data.checkedOn}T00:00:00.000Z`);
  const validUntil = Date.parse(data.validUntil);

  assert.ok(Number.isFinite(checkedAt));
  assert.ok(validUntil > checkedAt);
  assert.ok(validUntil - checkedAt <= 30 * 24 * 60 * 60 * 1000);
});

test('nearby place records have persisted coordinates and map links', async () => {
  const contents = await readFile(new URL('../public/nearby-places.json', import.meta.url), 'utf8');
  const data = JSON.parse(contents);

  assert.ok(data.places.length > 0);
  for (const place of data.places) {
    assert.ok(Number.isFinite(place.latitude));
    assert.ok(Number.isFinite(place.longitude));
    assert.ok(place.mapsUri.startsWith('https://maps.google.com/'));
  }
});