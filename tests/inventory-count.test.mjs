import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('the published premium-plot count stays below 10', async () => {
  const contents = await readFile(new URL('../public/site-data.json', import.meta.url), 'utf8');
  const siteData = JSON.parse(contents);

  assert.ok(Number.isInteger(siteData.availablePlots));
  assert.ok(siteData.availablePlots >= 0 && siteData.availablePlots < 10);
});