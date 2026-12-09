import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const dom = new JSDOM('<!doctype html><html><body></body></html>');
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const server = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  configFile: false,
  resolve: {
    alias: { '@iris': fileURLToPath(new URL('../../iris-shell/src', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
});
after(async () => {
  await server.close();
  dom.window.close();
});

const { Accordion } = await server.ssrLoadModule('/src/components/Accordion/Accordion.tsx');

test('sections open independently and close without affecting other sections', async () => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const items = [
    { id: 'one', title: 'First', content: 'First content', defaultExpanded: true },
    { id: 'two', title: 'Second', content: 'Second content' },
  ];
  try {
    await act(() => root.render(React.createElement(Accordion, { items, headingLevel: 2 })));
    const buttons = container.querySelectorAll('button');
    const panels = [...buttons].map((button) => document.getElementById(button.getAttribute('aria-controls')));
    assert.equal(buttons.length, 2);
    assert.equal(buttons[0].parentElement.getAttribute('aria-level'), '2');
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'true');
    assert.equal(buttons[1].getAttribute('aria-expanded'), 'false');
    assert.equal(panels[0].getAttribute('aria-labelledby'), buttons[0].id);
    assert.equal(panels[0].hidden, false);
    assert.equal(panels[1].hidden, true);

    await act(() => buttons[1].click());
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'true');
    assert.equal(buttons[1].getAttribute('aria-expanded'), 'true');
    assert.equal(panels[0].hidden, false);
    assert.equal(panels[1].hidden, false);

    await act(() => buttons[0].click());
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'false');
    assert.equal(buttons[1].getAttribute('aria-expanded'), 'true');
    assert.equal(panels[0].hidden, true);
    assert.equal(panels[1].hidden, false);
  } finally {
    await act(() => root.unmount());
    container.remove();
  }
});

test('expanded state follows item IDs when sections are reordered', async () => {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  const items = [
    { id: 'one', title: 'First', content: 'First content' },
    { id: 'two', title: 'Second', content: 'Second content' },
  ];
  try {
    await act(() => root.render(React.createElement(Accordion, { items })));
    await act(() => container.querySelectorAll('button')[1].click());
    await act(() => root.render(React.createElement(Accordion, { items: [...items].reverse() })));
    const buttons = container.querySelectorAll('button');
    assert.equal(buttons[0].textContent, 'Second');
    assert.equal(buttons[0].getAttribute('aria-expanded'), 'true');
    assert.equal(buttons[1].getAttribute('aria-expanded'), 'false');
  } finally {
    await act(() => root.unmount());
    container.remove();
  }
});
