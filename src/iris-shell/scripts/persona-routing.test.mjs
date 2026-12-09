import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

class TestWindow extends EventTarget {
  entries = [{ hash: '#/welcome', state: null }];
  index = 0;
  location = {
    get hash() { return browser.entries[browser.index].hash; },
    set hash(hash) {
      browser.entries.splice(browser.index + 1);
      browser.entries.push({ hash, state: null });
      browser.index++;
      browser.dispatchEvent(new Event('hashchange'));
    },
    get href() { return `http://example.test/${this.hash}`; },
  };
  history = {
    get state() { return browser.entries[browser.index].state; },
    replaceState(state, _title, url) {
      const hash = url.startsWith('#') ? url : new URL(url).hash;
      browser.entries[browser.index] = { hash, state };
    },
    go(offset) {
      browser.index += offset;
      browser.dispatchEvent(new Event('hashchange'));
    },
  };
  scrollTo() {}
}

const browser = new TestWindow();
globalThis.window = browser;
const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};

const server = await createServer({
  root: fileURLToPath(new URL('..', import.meta.url)),
  configFile: false,
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true },
});
after(() => server.close());

const router = await server.ssrLoadModule('/src/lib/router.ts');
const { favoriteHref } = await server.ssrLoadModule('/src/lib/useFavorites.ts');
const { AppShellProvider, useAppShell } = await server.ssrLoadModule('/src/lib/appShellContext.tsx');
const { Link } = await server.ssrLoadModule('/src/components/Link/Link.tsx');

test('navigation, page state and history retain the persona', () => {
  router.navigate('#/helpdesk-user/users?select=one');
  router.navigate('#/users/one?tab=memberships');
  assert.equal(browser.location.hash, '#/helpdesk-user/users/one?tab=memberships');
  router.replaceHash('#/helpdesk-user/users/one?tab=general');
  router.navigate('#/groups');
  assert.equal(browser.location.hash, '#/helpdesk-user/groups');
  browser.history.go(-1);
  assert.equal(browser.location.hash, '#/helpdesk-user/users/one?tab=general');
  browser.history.go(1);
  assert.equal(browser.location.hash, '#/helpdesk-user/groups');
});

test('plain links keep the persona and explicit links switch it', () => {
  browser.location.hash = '#/tree/folder?dialog=create';
  assert.equal(browser.location.hash, '#/helpdesk-user/tree/folder?dialog=create');
  router.navigate('#/admin-user/users/one?tab=general');
  assert.equal(browser.location.hash, '#/admin-user/users/one?tab=general');
  browser.history.go(-1);
  assert.equal(browser.location.hash, '#/helpdesk-user/tree/folder?dialog=create');
  browser.history.go(1);
  assert.equal(browser.location.hash, '#/admin-user/users/one?tab=general');
});

test('adding a saved persona to a legacy link is safe to repeat', () => {
  const link = router.withPersona('#/users?select=one', 'helpdesk-user');
  assert.equal(link, '#/helpdesk-user/users?select=one');
  assert.equal(router.withPersona(link, 'helpdesk-user'), link);
  assert.equal(router.withPersona('#/admin-user/users', 'helpdesk-user'), '#/admin-user/users');
});

test('saved links preserve their own persona, including folders and query state', () => {
  const saved = { id: 'folder', name: 'Folder', type: 'Folder', href: '#/helpdesk-user/tree/folder' };
  assert.equal(favoriteHref(saved), '#/helpdesk-user/favorites/folder');
  assert.equal(favoriteHref({ ...saved, type: 'View', href: '#/helpdesk-user/users?filter=abc' }), '#/helpdesk-user/users?filter=abc');
  assert.equal(favoriteHref({ ...saved, href: '#/tree/folder' }), '#/admin-user/favorites/folder');
  assert.match(renderToStaticMarkup(React.createElement(Link, { href: '#/users/one?tab=general' }, 'User')), /href="#\/admin-user\/users\/one\?tab=general"/);
});

test('the URL wins over saved persona, while legacy links use the saved persona', () => {
  function Persona() {
    return React.createElement('span', null, useAppShell().persona?.id ?? 'none');
  }
  const renderPersona = () => renderToStaticMarkup(React.createElement(AppShellProvider, null, React.createElement(Persona)));
  storage.set('ars.persona', 'helpdesk-user');
  router.navigate('#/admin-user/users');
  assert.equal(renderPersona(), '<span>admin-user</span>');
  router.navigate('#/welcome');
  browser.location.hash = '#/users?select=one';
  assert.equal(renderPersona(), '<span>helpdesk-user</span>');
});

test('sign-out route stays unprefixed and navigation guards receive full paths', () => {
  router.navigate('#/admin-user/users');
  let blocked;
  router.setNavigationGuard((path) => { blocked = path; return false; });
  router.navigate('#/groups');
  assert.equal(blocked, '#/admin-user/groups');
  assert.equal(browser.location.hash, '#/admin-user/users');
  router.setNavigationGuard(null);
  router.navigate('#/welcome');
  assert.equal(browser.location.hash, '#/welcome');
});

test('a blocked sign-out clears the persona only after navigation is confirmed', () => {
  router.navigate('#/admin-user/users');
  let pending;
  let signedOut = false;
  router.setNavigationGuard((path, onNavigate) => {
    pending = () => router.navigate(path, onNavigate);
    return false;
  });
  router.navigate('#/welcome', () => { signedOut = true; });
  assert.equal(signedOut, false);
  assert.equal(browser.location.hash, '#/admin-user/users');
  router.setNavigationGuard(null);
  pending();
  assert.equal(browser.location.hash, '#/welcome');
  assert.equal(signedOut, true);
});
