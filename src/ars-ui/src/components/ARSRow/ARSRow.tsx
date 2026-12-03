import type { MouseEventHandler, ReactNode } from 'react';
import { cx } from '@iris/lib/cx.js';
import { Badge, type BadgeTone } from '@iris/components/Badge/Badge.js';
import { Checkbox } from '@iris/components/Checkbox/Checkbox.js';
import { IconButton } from '@iris/components/IconButton/IconButton.js';
import { Link } from '@iris/components/Link/Link.js';
import { CellText, TableCell } from '@iris/components/TableCell/TableCell.js';
import { TagList } from '../../parts/TagList/TagList.js';
import { rowLinkProps } from '../../parts/TableHeadRow/rowLink.js';
import styles from './ARSRow.module.css';

export interface ARSRowProps {
  /** Figma "Property 1": a user row, or a row in a mixed-object list. */
  variant?: 'User' | 'Mixed';
  name: string;
  /** Shows the name as a link, as in the ARS_Table Mixed rows. */
  href?: string;
  /** Icon on the name cell's button. */
  icon?: string;
  /** User rows: status badge text. */
  status?: string;
  statusTone?: BadgeTone;
  /** User rows. */
  description?: string;
  /** Mixed rows: the object's type, e.g. "User". */
  objectType?: string;
  tags?: string[];
  location?: string;
  selected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
  onOpen?: () => void;
  onMore?: MouseEventHandler<HTMLElement>;
  onRemoveTag?: (tag: string) => void;
  /** Cells for the columns added from the table settings menu, before the action cell. */
  extraCells?: ReactNode;
  className?: string;
}

/** ARS_Row — one object row of the ARS directory table. Figma: 111:29461. */
export function ARSRow({
  variant = 'User',
  name,
  href,
  icon = 'User',
  status,
  statusTone = 'success',
  description,
  objectType,
  tags = [],
  location,
  selected = false,
  onSelectedChange,
  onOpen,
  onMore,
  onRemoveTag,
  extraCells,
  className,
}: ARSRowProps) {
  const isUser = variant === 'User';
  const { className: clickable, ...linkProps } = rowLinkProps(href);
  return (
    <div role="row" className={cx(styles.row, clickable, className)} {...linkProps}>
      <TableCell inset="s" className={styles.check}>
        <Checkbox checked={selected} onChange={onSelectedChange} ariaLabel={`Select ${name}`} />
      </TableCell>
      <TableCell className={styles.name}>
        <IconButton icon={icon} ariaLabel={`Open ${name}`} onClick={onOpen} />
        {href ? (
          <Link href={href} className={styles.nameLink} data-row-link>
            {name}
          </Link>
        ) : (
          <CellText strong>{name}</CellText>
        )}
      </TableCell>
      {isUser ? (
        <>
          <TableCell className={styles.status}>
            {status && <Badge tone={statusTone}>{status}</Badge>}
          </TableCell>
          <TableCell className={styles.fill}>
            <CellText>{description}</CellText>
          </TableCell>
          <TableCell className={styles.tagsUser}>
            <TagList tags={tags} onRemove={onRemoveTag} />
          </TableCell>
          <TableCell gap="s" className={styles.location}>
            <CellText>{location}</CellText>
          </TableCell>
        </>
      ) : (
        <>
          <TableCell className={styles.type}>
            <CellText>{objectType}</CellText>
          </TableCell>
          <TableCell className={styles.tagsMixed}>
            <TagList tags={tags} onRemove={onRemoveTag} />
          </TableCell>
          <TableCell gap="s" className={styles.fill}>
            <CellText>{location}</CellText>
          </TableCell>
        </>
      )}
      {extraCells}
      <TableCell inset="button" divider={false}>
        <IconButton icon="DotsThree" ariaLabel={`More actions for ${name}`} onClick={onMore} />
      </TableCell>
    </div>
  );
}
