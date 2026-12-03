import type { KeyboardEvent, MouseEvent } from 'react';
import styles from './rowLink.module.css';

function openRowLink(row: HTMLElement, event?: MouseEvent<HTMLElement>) {
  const link = row.querySelector<HTMLAnchorElement>('a[data-row-link]');
  if (!link) throw new Error('Clickable table row is missing its primary link');
  if (!event) {
    link.click();
    return;
  }
  link.dispatchEvent(new window.MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    button: event.button,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
    shiftKey: event.shiftKey,
    altKey: event.altKey,
  }));
}

function onClick(event: MouseEvent<HTMLDivElement>) {
  if (event.defaultPrevented || event.button !== 0) return;
  const target = event.target;
  if (target instanceof Element && target.closest('a, button, input, select, textarea, label, [role="button"], [role="link"], [contenteditable="true"]')) return;
  openRowLink(event.currentTarget, event);
}

function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
  if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
  event.preventDefault();
  openRowLink(event.currentTarget);
}

export function rowLinkProps(href?: string) {
  if (!href || href === '#') return {};
  return { className: styles.clickable, tabIndex: 0, onClick, onKeyDown };
}
