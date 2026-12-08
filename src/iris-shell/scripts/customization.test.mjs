import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import {
  defaultCustomization, readCustomization, reorderEntries, writeCustomization,
} from '../src/views/Customization/customizationData.ts';
import { hexToHsv, hsvToHex } from '../src/views/Customization/colorMath.ts';

let storage;
beforeEach(() => {
  storage = new Map();
  globalThis.localStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  };
});

test('entry changes and branding drafts survive reopening without publishing', () => {
  const data = defaultCustomization();
  const entries = data.entries.user.General;
  const reordered = reorderEntries(entries, entries[0].id, entries.length);
  assert.ok(reordered);
  assert.equal(reordered.at(-1).name, 'First name');
  assert.equal(entries[0].name, 'First name');
  data.entries.user.General = reordered;
  data.branding.color = '#123456';
  writeCustomization(data);
  const reopened = readCustomization();
  assert.equal(reopened.entries.user.General.at(-1).name, 'First name');
  assert.equal(reopened.branding.color, '#123456');
  assert.notEqual(reopened.publishedBranding.color, reopened.branding.color);
});

test('invalid reorders and damaged saved data are rejected', () => {
  const entries = defaultCustomization().entries.user.General;
  assert.equal(reorderEntries(entries, 'missing', 1), null);
  assert.equal(reorderEntries(entries, entries[0].id, 0), null);
  assert.equal(reorderEntries(entries, entries[0].id, entries.length + 1), null);
  storage.set('ars.customization.prototype', '{"entries":{}}');
  assert.throws(() => readCustomization(), /Invalid customization/);
  assert.equal(storage.get('ars.customization.prototype'), '{"entries":{}}');
});

test('advanced entry settings are saved and invalid ones are rejected', () => {
  const data = defaultCustomization();
  const entry = data.entries.user.General[0];
  entry.advanced = {
    syntax: 'DN', multivalued: true, populateListView: false, displayFindIn: true,
    allowChangeFindIn: true, displayObjectName: false, useAsq: false, findInDefault: 'OU=Staff',
  };
  writeCustomization(data);
  assert.equal(readCustomization().entries.user.General[0].advanced.findInDefault, 'OU=Staff');
  entry.advanced = { syntax: 'DN' };
  writeCustomization(data);
  assert.throws(() => readCustomization(), /Invalid customization/);
});

test('colors convert between hex and hue, saturation and brightness', () => {
  for (const hex of ['#00A6F4', '#FF0000', '#123456', '#FFFFFF', '#000000', '#808080']) {
    assert.equal(hsvToHex(hexToHsv(hex)), hex);
  }
  const { s, v } = hexToHsv('#00A6F4');
  assert.ok(s > 0.99 && v > 0.95);
  assert.throws(() => hexToHsv('#12'), /six-digit/);
});
