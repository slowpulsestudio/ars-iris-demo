import { ARSActionBar } from '@ars';
import { useAppShell } from '../../lib/appShellContext.js';

export interface ListBulkBarProps {
  /** Every row the list shows, across its pages. */
  rows: { id: string; href?: string; objectType?: string; type?: string }[];
  pageRows: { id: string; href?: string; objectType?: string; type?: string }[];
  selectedIds: string[];
  onSelectedIdsChange: (ids: string[]) => void;
}

/**
 * ListBulkBar — the ARS bulk action bar (ARS_Action_bar 2385:59821) for a list whose rows can be ticked, the
 * same bar as the Managed Units pages. Select page and Ask AI work; Move and Delete have no flow on these
 * lists yet. Copy and Properties are omitted from the action bar.
 */
export function ListBulkBar({ rows, pageRows, selectedIds, onSelectedIdsChange }: ListBulkBarProps) {
  const { setAiOpen } = useAppShell();
  const selectedRows = rows.filter((row) => selectedIds.includes(row.id));
  const selectedTypes = new Set(selectedRows.map((row) => row.objectType ?? row.type).filter(Boolean));
  const mixedTypes = selectedTypes.size > 1;
  return (
    <ARSActionBar
      open={selectedIds.length > 0}
      selectedCount={selectedIds.length}
      totalCount={rows.length}
      showTotal
      layout="inline"
      hiddenActions={mixedTypes ? ['Copy', 'Properties'] : undefined}
      onAction={(label) => {
        if (label === 'Select page') onSelectedIdsChange(pageRows.map((r) => r.id));
        if (label === 'Ask AI') setAiOpen(true);
      }}
      onDismiss={() => onSelectedIdsChange([])}
    />
  );
}
