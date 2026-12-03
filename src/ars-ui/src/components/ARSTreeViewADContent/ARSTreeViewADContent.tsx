import type { DragEvent, MouseEvent, ReactNode } from 'react';
import { Checkbox } from '@iris/components/Checkbox/Checkbox.js';
import { Icon } from '@iris/components/Icon/Icon.js';
import { IconButton } from '@iris/components/IconButton/IconButton.js';
import { Link } from '@iris/components/Link/Link.js';
import { TableCell, CellText } from '@iris/components/TableCell/TableCell.js';
import type { ARSHeaderProps } from '../ARSHeader/ARSHeader.js';
import type { ARSTableToolbarProps } from '../ARSTableToolbar/ARSTableToolbar.js';
import { ARSPagination, type ARSPaginationProps } from '../ARSPagination/ARSPagination.js';
import type { ARSColumnSorting } from '../ARSSortableHeaderCell/ARSSortableHeaderCell.js';
import { TableHeadRow } from '../../parts/TableHeadRow/TableHeadRow.js';
import { TableRows } from '../../parts/TableHeadRow/TableRows.js';
import { ContentScreen } from '../../parts/ContentScreen/ContentScreen.js';
import styles from './ARSTreeViewADContent.module.css';
import type { ARSColumnSettings } from '../../parts/TableHeadRow/columnSettings.js';
import { ExtraCells } from '../../parts/TableHeadRow/ExtraCells.js';
import { rowLinkProps } from '../../parts/TableHeadRow/rowLink.js';
import { cx } from '@iris/lib/cx.js';

export interface ARSTreeViewADRow {
  /** Text for the columns added from the table settings menu, by column. */
  extra?: Record<string, ReactNode>;
  id: string;
  name: string;
  icon: string;
  href?: string;
  objectType: string;
  description: string;
}

export interface ARSTreeViewADContentProps {
  /** ARS_Header; Figma uses Variant1 (Folder icon). */
  header: ARSHeaderProps;
  /** ARS_Table_Toolbar; Figma uses the "Basic" variant. */
  toolbar?: ARSTableToolbarProps;
  /** Applied-filter pills between the toolbar and the table (not drawn in Figma). */
  filters?: ReactNode;
  /** Whether the pill row is open; it opens and closes with a height transition. */
  filtersOpen?: boolean;
  rows: ARSTreeViewADRow[];
  /** Heading of the middle column; Figma's Groups list calls it "Group type". */
  typeLabel?: string;
  selected?: Set<string>;
  onSelectionChange?: (next: Set<string>) => void;
  onColumns?: () => void;
  onMore?: (id: string, event: MouseEvent<HTMLElement>) => void;
  /** Makes rows draggable, e.g. onto a folder in the directory tree. */
  onRowDragStart?: (id: string, event: DragEvent<HTMLElement>) => void;
  onRowDragEnd?: () => void;
  /** Sorting and filtering from the column heads (IM / Sortable header cell). */
  sorting?: ARSColumnSorting;
  /** The right-most column head's table settings menu: the columns to show, in their order. */
  columnSettings?: ARSColumnSettings;
  pagination: ARSPaginationProps;
  /** Shown in place of the table, e.g. an empty state. Not drawn in Figma. */
  empty?: ReactNode;
  className?: string;
}

/**
 * Tree_View_AD_Content — the contents of an AD folder in Tree view:
 * ARS_Header, ARS_Table_Toolbar, a Name / Object type / Description table
 * and ARS_Pagination. Figma: 4517:19943.
 */
export function ARSTreeViewADContent({
  header,
  toolbar,
  filters,
  filtersOpen,
  rows,
  typeLabel = 'Object type',
  selected = new Set(),
  onSelectionChange,
  onColumns,
  onMore,
  onRowDragStart,
  onRowDragEnd,
  sorting,
  columnSettings,
  pagination,
  empty,
  className,
}: ARSTreeViewADContentProps) {
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggle = (id: string, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(id);
    else next.delete(id);
    onSelectionChange?.(next);
  };

  if (empty) {
    return (
      <ContentScreen header={header} toolbar={toolbar} filters={filters} filtersOpen={filtersOpen} className={className}>
        {empty}
      </ContentScreen>
    );
  }

  return (
    <ContentScreen header={header} toolbar={toolbar} filters={filters} filtersOpen={filtersOpen} className={className}>
      <div role="table" className={styles.table}>
        <TableHeadRow
          columns={[
            { label: 'Name', width: 180 },
            { label: typeLabel, width: 119 },
            { label: 'Description' },
          ]}
          allSelected={allSelected}
          someSelected={selected.size > 0}
          onSelectAll={(on) => onSelectionChange?.(on ? new Set(rows.map((r) => r.id)) : new Set())}
          actionsWidth={70}
          actions={<IconButton icon="SlidersHorizontal" ariaLabel="Columns" onClick={onColumns} />}
          sorting={sorting}
          columnSettings={columnSettings}
        />
        <TableRows>{rows.map((row) => {
          const { className: clickable, ...linkProps } = rowLinkProps(row.href);
          return (
          <div
            key={row.id}
            role="row"
            className={cx(styles.row, clickable)}
            {...linkProps}
            draggable={!!onRowDragStart}
            onDragStart={onRowDragStart && ((e) => onRowDragStart(row.id, e))}
            onDragEnd={onRowDragEnd}
          >
            <TableCell inset="s" className={styles.check}>
              <Checkbox
                checked={selected.has(row.id)}
                onChange={(on) => toggle(row.id, on)}
                ariaLabel={`Select ${row.name}`}
              />
            </TableCell>
            <TableCell gap="s" className={styles.name}>
              <Icon name={row.icon} size="20px" className={styles.icon} />
              <Link href={row.href ?? '#'} className={styles.nameLink} data-row-link>
                {row.name}
              </Link>
            </TableCell>
            <TableCell className={styles.type}>
              <CellText>{row.objectType}</CellText>
            </TableCell>
            <TableCell className={styles.fill}>
              <CellText>{row.description}</CellText>
            </TableCell>
            <ExtraCells settings={columnSettings} values={row.extra} />
            <TableCell inset="button" className={styles.actions}>
              <IconButton icon="DotsThree" ariaLabel={`More actions for ${row.name}`} onClick={(e) => onMore?.(row.id, e)} />
            </TableCell>
          </div>
        ); })}</TableRows>
        <ARSPagination className={styles.pagination} {...pagination} />
      </div>
    </ContentScreen>
  );
}
