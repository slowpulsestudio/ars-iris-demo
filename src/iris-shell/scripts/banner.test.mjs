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

const { Banner } = await server.ssrLoadModule('/src/components/Banner/Banner.tsx');
const { Icon } = await server.ssrLoadModule('/src/components/Icon/Icon.tsx');
const iconMarkup = (name) => renderToStaticMarkup(React.createElement(Icon, { name, size: '24px' }));
const bannerMarkup = (props) => renderToStaticMarkup(React.createElement(Banner, { title: 'Message', ...props }));

test('warning and error use their Figma status icons by default', () => {
  assert.ok(bannerMarkup({ tone: 'warning' }).includes(iconMarkup('WarningCircle')));
  assert.ok(bannerMarkup({ tone: 'error' }).includes(iconMarkup('Warning')));
});

test('an explicit icon still overrides the tone', () => {
  assert.ok(bannerMarkup({ tone: 'error', icon: 'Info' }).includes(iconMarkup('Info')));
});
