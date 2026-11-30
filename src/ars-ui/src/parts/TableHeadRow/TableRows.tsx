import { useLayoutEffect, useRef, type ReactNode } from 'react';
import styles from './TableRows.module.css';

export function TableRows({ children }: { children: ReactNode }) {
  const rowsRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const rows = rowsRef.current;
    const head = rows?.closest('[role="table"]')?.querySelector<HTMLElement>('[data-table-head]');
    if (!rows || !head) return;

    const syncHead = () => {
      head.style.setProperty('--ars-table-scrollbar-width', `${rows.offsetWidth - rows.clientWidth}px`);
      head.scrollLeft = rows.scrollLeft;
    };
    const syncRows = () => { rows.scrollLeft = head.scrollLeft; };
    const observer = new ResizeObserver(syncHead);
    observer.observe(rows);
    rows.addEventListener('scroll', syncHead, { passive: true });
    head.addEventListener('scroll', syncRows, { passive: true });
    syncHead();
    return () => {
      observer.disconnect();
      rows.removeEventListener('scroll', syncHead);
      head.removeEventListener('scroll', syncRows);
    };
  });

  return (
    <div ref={rowsRef} role="rowgroup" aria-label="Table rows" tabIndex={0} data-table-scroll className={styles.rows}>
      {children}
    </div>
  );
}
