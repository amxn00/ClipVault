import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const js = await readFile(new URL('../app.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('HTML loads the app stylesheet and script', () => {
  assert.match(html, /href="styles\.css"/);
  assert.match(html, /src="app\.js"/);
});

test('HTML contains the core library and resource form controls', () => {
  for (const id of ['resourceGrid', 'resourceForm', 'resourceUrl', 'resourceTitle', 'searchInput', 'collectionList', 'emptyState']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
  }
});

test('dialogs and view controls expose accessible names', () => {
  assert.match(html, /aria-labelledby="modalTitle"/);
  assert.match(html, /aria-labelledby="detailTitle"/);
  assert.match(html, /aria-label="Grid view"/);
  assert.match(html, /aria-label="List view"/);
  assert.match(html, /aria-label="Toggle navigation"/);
});

test('resource interactions and local persistence are implemented', () => {
  for (const feature of ['localStorage', 'function addResource', 'function addCollection', 'function details', 'function act', 'data-action="favorite"']) {
    assert.ok(js.includes(feature), `missing implementation marker: ${feature}`);
  }
});

test('layout supports responsive and reduced-motion preferences', () => {
  assert.match(css, /@media\s*\(max-width:\s*760px\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
});
