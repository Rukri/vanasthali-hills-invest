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

test('the map uses the confirmed Vanasthali Hills site pin', async () => {
  const contents = await readFile(new URL('../public/nearby-places.json', import.meta.url), 'utf8');
  const data = JSON.parse(contents);

  assert.equal(data.project.latitude, 17.3715);
  assert.equal(data.project.longitude, 78.6121);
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

test('every displayed nearby place is within 8 km of the confirmed project pin', async () => {
  const contents = await readFile(new URL('../public/nearby-places.json', import.meta.url), 'utf8');
  const data = JSON.parse(contents);
  const radians = (degrees) => degrees * Math.PI / 180;
  const distanceKm = (place) => {
    const latitudeDelta = radians(place.latitude - data.project.latitude);
    const longitudeDelta = radians(place.longitude - data.project.longitude);
    const startLatitude = radians(data.project.latitude);
    const endLatitude = radians(place.latitude);
    const arc = Math.sin(latitudeDelta / 2) ** 2
      + Math.cos(startLatitude) * Math.cos(endLatitude) * Math.sin(longitudeDelta / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
  };

  for (const place of data.places) {
    assert.ok(distanceKm(place) <= 8, `${place.name} is outside the nearby radius`);
  }
});