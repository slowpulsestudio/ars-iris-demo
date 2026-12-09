import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const server = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
});
after(() => server.close());

const { Radio } = await server.ssrLoadModule('/src/components/Radio/Radio.tsx');
const render = (options, value, size) => renderToStaticMarkup(React.createElement(Radio, {
  label: 'Choices', options, value, size, onChange: () => {},
}));

test('existing string options remain a labelled, mutually exclusive radio group', () => {
  const html = render(['First', 'Second'], 'Second');
  const inputs = html.match(/<input[^>]+>/g);
  assert.equal(inputs.length, 2);
  assert.match(html, /role="radiogroup" aria-label="Choices"/);
  assert.doesNotMatch(inputs[0], /checked=""/);
  assert.match(inputs[1], /checked=""/);
  assert.match(html, />First<\/span>/);
  assert.match(html, />Second<\/span>/);
});

test('rich options expose disabled state, descriptions and names without visible labels', () => {
  const html = render([
    { value: 'first', label: 'First', supportingText: 'An explanation', disabled: true },
    { value: 'second' },
  ], 'first', 'medium');
  const inputs = html.match(/<input[^>]+>/g);
  assert.match(inputs[0], /disabled=""/);
  assert.match(inputs[0], /checked=""/);
  const descriptionId = inputs[0].match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(descriptionId);
  assert.ok(html.includes(`id="${descriptionId}"`));
  assert.match(html, />An explanation<\/span>/);
  assert.match(inputs[1], /aria-label="second"/);
});
