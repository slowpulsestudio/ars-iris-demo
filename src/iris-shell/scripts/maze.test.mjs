import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

process.env.VITE_MAZE_API_KEY = '';
const server = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
});
after(() => server.close());

const { installMazeSnippet } = await server.ssrLoadModule('/src/maze.ts');

test('installs the loader once per call, preserves the session and propagates the nonce', () => {
  const values = new Map([['maze-us', 'existing-session']]);
  const appended = [];
  globalThis.window = {
    sessionStorage: {
      getItem: (key) => values.get(key),
      setItem: (key, value) => values.set(key, value),
    },
  };
  globalThis.document = {
    createElement: () => ({}),
    querySelectorAll: () => [{ src: new URL('../src/maze.ts', import.meta.url).href, nonce: 'test-nonce' }],
    head: { appendChild: (element) => appended.push(element) },
  };

  installMazeSnippet('test-key');
  assert.equal(values.get('maze-us'), 'existing-session');
  assert.equal(appended.length, 1);
  assert.equal(appended[0].src, 'https://snippet.maze.co/maze-universal-loader.js?apiKey=test-key');
  assert.equal(appended[0].async, true);
  assert.equal(appended[0].nonce, 'test-nonce');
  assert.equal(window.mazeUniversalSnippetApiKey, 'test-key');
});

test('initializes a session when none exists and handles unavailable session storage', () => {
  const values = new Map();
  window.sessionStorage = {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
  };
  installMazeSnippet('test-key');
  assert.match(values.get('maze-us'), /^\d+$/);

  window.sessionStorage.getItem = () => { throw new Error('Storage unavailable'); };
  const warn = console.warn;
  const warnings = [];
  let loaded = false;
  const append = document.head.appendChild;
  document.head.appendChild = () => { loaded = true; };
  console.warn = (...args) => warnings.push(args);
  try {
    installMazeSnippet('test-key');
    assert.equal(loaded, true);
    assert.match(warnings[0][0], /could not access session storage/);
  } finally {
    console.warn = warn;
    document.head.appendChild = append;
  }
});

test('does not load Maze when the key is missing', () => {
  const warn = console.warn;
  const warnings = [];
  console.warn = (...args) => warnings.push(args);
  const original = document.head.appendChild;
  let appended = false;
  document.head.appendChild = () => { appended = true; };
  try {
    installMazeSnippet(undefined);
    assert.equal(appended, false);
    assert.match(warnings[0][0], /not configured/);
  } finally {
    console.warn = warn;
    document.head.appendChild = original;
  }
});
