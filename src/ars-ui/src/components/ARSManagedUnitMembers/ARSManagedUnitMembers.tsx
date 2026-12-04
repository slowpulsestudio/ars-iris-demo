import type { MouseEventHandler, ReactNode } from 'react';
import { cx } from '@iris/lib/cx.js';
import { Icon } from '@iris/components/Icon/Icon.js';
import { IconButton } from '@iris/components/IconButton/IconButton.js';
import { Link } from '@iris/components/Link/Link.js';
import { Checkbox } from '@iris/components/Checkbox/Checkbox.js';
import { CellText, TableCell } from '@iris/components/TableCell/TableCell.js';
import { ARSPagination, type ARSPaginationProps } from '../ARSPagination/ARSPagination.js';
import { ARSTableToolbar } from '../ARSTableToolbar/ARSTableToolbar.js';
import { ARSUserPageHeader } from '../ARSUserPageHeader/ARSUserPageHeader.js';
import type { ARSColumnSorting } from '../ARSSortableHeaderCell/ARSSortableHeaderCell.js';
import { TableHeadRow } from '../../parts/TableHeadRow/TableHeadRow.js';
import { TableRows } from '../../parts/TableHeadRow/TableRows.js';
import styles from './ARSManagedUnitMembers.module.css';
import type { ARSColumnSettings } from '../../parts/TableHeadRow/columnSettings.js';
import { ExtraCells } from '../../parts/TableHeadRow/ExtraCells.js';

export interface ARSManagedUnitMember {
  /** Text for the columns added from the table settings menu, by column. */
  extra?: Record<string, ReactNode>;
  id: string;
  name: string;
  description: string;
  /** "User" or "Group". */
  type: string;
  href?: string;
}

export interface ARSManagedUnitMembersProps {
  /** The managed unit's name; the title reads "[name] Members". */
  unitName: string;
  /** "[Directory name] [Location]" under the title. */
  directory: string;
  location: string;
  search?: string;
  onSearchChange?: (value: string) => void;
  /** The search's placeholder; defaults to Figma's "Search all members of ..." (7074:5172). */
  searchPlaceholder?: string;
  /** The filter button beside the search. */
  onFilter?: MouseEventHandler<HTMLElement>;
  /** How many conditions are applied; shown as a badge on the filter button. */
  filterCount?: number;
  /** The filter panel is open. */
  filterPressed?: boolean;
  rows: ARSManagedUnitMember[];
  selected?: Set<string>;
  onSelectionChange?: (next: Set<string>) => void;
  pagination: ARSPaginationProps;
  /** Shown in place of the table and paging, e.g. when the filter leaves no members. Not drawn in Figma. */
  empty?: ReactNode;
  onBack?: () => void;
  onNextItem?: () => void;
  onPreviousItem?: () => void;
  onMore?: MouseEventHandler<HTMLElement>;
  /** The head's column settings button (Figma ARS_Table_Config). */
  onColumns?: MouseEventHandler<HTMLElement>;
  /** Sorting and filtering from the column heads (IM / Sortable header cell). */
  sorting?: ARSColumnSorting;
  /** The right-most column head's table settings menu: the columns to show, in their order. */
  columnSettings?: ARSColumnSettings;
  className?: string;
}

/**
 * ARS_Managed_Unit_Members — a managed unit's members: the group-style header,
 * a search and a Name / Description / Type table with paging. Figma: 7074:6939
 * (ARS_WebUI2_Managed-Units), not in ARS - Primary.
 */
export function ARSManagedUnitMembers({
  unitName,
  directory,
  location,
  search,
  onSearchChange,
  searchPlaceholder = 'Search all members of ...',
  onFilter,
  filterCount,
  filterPressed,
  rows,
  selected = new Set(),
  onSelectionChange,
  pagination,
  empty,
  onBack,
  onNextItem,
  onPreviousItem,
  onMore,
  onColumns,
  sorting,
  columnSettings,
  className,
}: ARSManagedUnitMembersProps) {
  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const toggle = (id: string, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(id);
    else next.delete(id);
    onSelectionChange?.(next);
  };

  return (
    <div className={cx(styles.root, className)}>
      <ARSUserPageHeader
        title={`${unitName} Members`}
        icon="UsersThree"
        objectClass={directory}
        objectName={location}
        onBack={onBack}
        onNextItem={onNextItem}
        onPreviousItem={onPreviousItem}
        onMore={onMore}
      />
      <ARSTableToolbar
        variant="4"
        search={search}
        onSearchChange={onSearchChange}
        onFilter={onFilter}
        filterCount={filterCount}
        filterPressed={filterPressed}
        searchPlaceholder={searchPlaceholder}
      />
      {empty ?? (
        <>
          <div role="table" aria-label="Members" className={styles.table}>
            <TableHeadRow
              columns={[{ label: 'Name', width: 180 }, { label: 'Description' }, { label: 'Type' }]}
              allSelected={allSelected}
              someSelected={selected.size > 0}
              onSelectAll={(on) => onSelectionChange?.(on ? new Set(rows.map((r) => r.id)) : new Set())}
              actions={<IconButton icon="SlidersHorizontal" ariaLabel="Columns" onClick={onColumns} />}
              actionsWidth={44}
              sorting={sorting}
              columnSettings={columnSettings}
            />
            <TableRows>{rows.map((row) => (
              <div key={row.id} role="row" className={styles.row}>
                <TableCell inset="s" className={styles.check}>
                  <Checkbox checked={selected.has(row.id)} onChange={(on) => toggle(row.id, on)} ariaLabel={`Select ${row.name}`} />
                </TableCell>
                <TableCell gap="s" className={styles.name}>
                  <Icon name={row.type === 'Group' ? 'UsersThree' : 'User'} size="20px" className={styles.icon} />
                  <Link href={row.href ?? '#'} className={styles.nameLink}>
                    {row.name}
                  </Link>
                </TableCell>
                <TableCell className={styles.fill}>
                  <CellText>{row.description}</CellText>
                </TableCell>
                <TableCell className={styles.type}>
                  <CellText>{row.type}</CellText>
                </TableCell>
                <ExtraCells settings={columnSettings} values={row.extra} />
              </div>
            ))}</TableRows>
          </div>
          <ARSPagination className={styles.pagination} {...pagination} />
        </>
      )}
    </div>
  );
}
