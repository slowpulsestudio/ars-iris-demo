import { useMemo, useState } from 'react';
import { Hub, Loupe } from '@lucasmarkes/hairline/react';
import { ARSAddMemberModal, ARSFilterArea, ARSGroupTable, ARSTableToolbar, EmptyState, type ARSGroupTableRow } from '@ars';
import { Pagination } from '../../components/Pagination/Pagination.js';
import { cx } from '../../lib/cx.js';
import { setHashParams, useHashParam, useHashSelection } from '../../lib/hashState.js';
import { addUserMemberships, removeUserMembership, useUserMemberships } from '../../lib/userMemberships.js';
import { useDirectoryGroups } from '../../lib/directoryStore.js';
import { useGroupHref } from '../../lib/groupLinks.js';
import { showToast } from '../../lib/toastStore.js';
import { ModalOverlay } from '../ModalOverlay/ModalOverlay.js';
import { useAdvancedFilter } from '../ListFilters/useAdvancedFilter.js';
import { renderArsFilterTag } from '../ListFilters/arsFilterTag.js';
import { ListBulkBar } from '../ListBulkBar/ListBulkBar.js';
import { NAMED_OBJECT_FIELDS } from './namedObjectFields.js';
import { GROUPS_MEMBERSHIPS_SEARCH, MEMBERSHIPS_PAGE_SIZE, MEMBERSHIPS_SORT_COLUMNS } from './membershipsTab.js';
import { useColumnSettings } from '../ListFilters/useColumnSettings.js';
import { useColumnSort } from '../ListFilters/useColumnSort.js';
import screen from '../ARSScreen/ARSScreen.module.css';
import styles from './GroupMembersTab.module.css';

const MODAL_PAGE_SIZE = 10;

export interface UserMembershipsTabProps {
  userId: string;
  userName: string;
}

/**
 * UserMembershipsTab — a user's Memberships tab: the groups the user is a member of, laid out as the group's
 * Memberships tab (ARS_Group_Members_Content, ARS_WebUI2_Groups 167:7662) without the view switch, since a
 * user has no members. A search, the memberships table with a remove button on each row, paging and the Add
 * Member modal to pick more groups. The data is sample content.
 */
export function UserMembershipsTab({ userId, userName }: UserMembershipsTabProps) {
  const groups = useUserMemberships(userId);
  const directoryGroups = useDirectoryGroups();
  const groupHrefFor = useGroupHref();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  // The ticked rows, the Add Member dialog and its chosen groups live in the address
  // (?tab=memberships&select=a,b&dialog=add-member&pick=c).
  const [selectedSet, setSelectedSet] = useHashSelection();
  const selected = useMemo(() => [...selectedSet], [selectedSet]);
  const [dialog] = useHashParam('dialog');
  const addOpen = dialog === 'add-member';
  const [pickParam, setPickParam] = useHashParam('pick');
  const addSelected = useMemo(() => (pickParam ? pickParam.split(',').filter(Boolean) : []), [pickParam]);
  const [addQuery, setAddQuery] = useState('');
  const [addPage, setAddPage] = useState(1);

  const rows = useMemo<ARSGroupTableRow[]>(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((g) => !q || [g.name, g.description, g.id].some((v) => v.toLowerCase().includes(q)))
      .map((g) => ({
        id: g.id,
        name: g.name,
        objectType: 'Group',
        description: g.description,
        objectId: g.id,
        href: groupHrefFor(g.parentId, g.id),
        icon: 'UsersThree',
      }));
  }, [groups, query, groupHrefFor]);

  const pageCount = Math.max(1, Math.ceil(rows.length / MEMBERSHIPS_PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const sort = useColumnSort(rows, MEMBERSHIPS_SORT_COLUMNS, undefined, () => setPage(1));
  // Every property is a column, so the table settings menu only shows, hides and moves them.
  const columns = useColumnSettings<ARSGroupTableRow>([]);

  const available = useMemo(() => {
    const have = new Set(groups.map((g) => g.id));
    return directoryGroups.filter((g) => !have.has(g.id)).map((g) => ({ ...g, objectId: g.id }));
  }, [directoryGroups, groups]);
  // The modal's filter is the ARS filter area (Figma Modal 4145:59111).
  const af = useAdvancedFilter(available, NAMED_OBJECT_FIELDS, 'bar', { renderPill: renderArsFilterTag, inlinePills: true });
  const candidates = useMemo(() => {
    const q = addQuery.trim().toLowerCase();
    return af.filtered.filter((g) => !q || [g.name, g.description].some((v) => v.toLowerCase().includes(q)));
  }, [af.filtered, addQuery]);
  const addPageCount = Math.max(1, Math.ceil(candidates.length / MODAL_PAGE_SIZE));
  const addSafePage = Math.min(addPage, addPageCount);

  const openAdd = () => {
    setAddQuery('');
    setAddPage(1);
    setHashParams({ dialog: 'add-member', pick: null });
  };
  const closeAdd = () => setHashParams({ dialog: null, pick: null });
  const saveAdd = () => {
    if (addSelected.length === 0) {
      closeAdd();
      return;
    }
    addUserMemberships(userId, addSelected);
    setHashParams({ dialog: null, pick: null });
    showToast(
      addSelected.length === 1 ? 'Member added successfully' : `${addSelected.length} members added successfully`,
      { supportingText: `Added ${userName} to ${addSelected.length === 1 ? 'the group' : 'the groups'}.` },
    );
  };

  // Figma's remove button (167:8103) doesn't say what it does: it takes the user out of the group, with Undo.
  const remove = (row: ARSGroupTableRow) => {
    setSelectedSet(new Set(selected.filter((id) => id !== row.id)));
    showToast(`${userName} removed from ${row.name}.`, { onUndo: removeUserMembership(userId, row.id) });
  };

  const search = query.trim();
  const empty =
    rows.length === 0 &&
    (search ? (
      <EmptyState
        className={styles.empty}
        figure={Loupe}
        message={`No memberships match “${search}”.`}
        actionLabel="Clear search"
        actionIcon="XCircle"
        onAction={() => setQuery('')}
      />
    ) : (
      <EmptyState
        className={styles.empty}
        figure={Hub}
        message={`${userName} is not a member of any group.`}
        actionLabel="Add groups"
        onAction={openAdd}
      />
    ));

  return (
    <div className={cx(styles.root, selected.length > 0 && screen.withBar)}>
      <ARSTableToolbar
        variant="Basic"
        hideFilter
        searchPlaceholder={GROUPS_MEMBERSHIPS_SEARCH}
        actionLabel="Add groups"
        onAction={openAdd}
        search={query}
        onSearchChange={(value) => {
          setQuery(value);
          setPage(1);
        }}
      />
      {empty || (
        <>
          <ARSGroupTable
            variant="Memberships"
            ariaLabel="Memberships"
            rows={sort.sorted.slice((safePage - 1) * MEMBERSHIPS_PAGE_SIZE, safePage * MEMBERSHIPS_PAGE_SIZE)}
            selectedIds={selected}
            onSelectedIdsChange={(ids) => setSelectedSet(new Set(ids))}
            onRemove={remove}
            columnSettings={columns.settings}
            sorting={sort.sorting}
          />
          <div className={styles.pagination}>
            <Pagination page={safePage} pageCount={pageCount} onPageChange={setPage} ariaLabel="Memberships pages" />
          </div>
          <ListBulkBar
            rows={rows.map((row) => ({ ...row, objectType: row.objectType }))}
            pageRows={sort.sorted.slice((safePage - 1) * MEMBERSHIPS_PAGE_SIZE, safePage * MEMBERSHIPS_PAGE_SIZE).map((row) => ({ ...row, objectType: row.objectType }))}
            selectedIds={selected}
            onSelectedIdsChange={(ids) => setSelectedSet(new Set(ids))}
          />
        </>
      )}
      <ModalOverlay open={addOpen} onClose={closeAdd} label="Add groups">
        <ARSAddMemberModal
          title="Add groups"
          found={candidates.length}
          rows={candidates.slice((addSafePage - 1) * MODAL_PAGE_SIZE, addSafePage * MODAL_PAGE_SIZE).map((g) => ({
            id: g.id,
            name: g.name,
            objectType: 'Group',
            description: g.description,
          }))}
          selectedIds={addSelected}
          onSelectedIdsChange={(ids) => setPickParam(ids.length ? ids.join(',') : null)}
          selectedItems={addSelected.map((id) => ({ id, label: directoryGroups.find((g) => g.id === id)?.name ?? id }))}
          search={addQuery}
          onSearchChange={(value) => {
            setAddQuery(value);
            setAddPage(1);
          }}
          onFilter={af.onFilter}
          filterCount={af.filterCount}
          filters={
            af.bar && (
              <ARSFilterArea onAdd={af.onFilter} onClear={af.clear}>
                {af.bar}
              </ARSFilterArea>
            )
          }
          empty={af.emptyWhen(candidates.length)}
          pagination={{
            page: addSafePage,
            pageCount: addPageCount,
            onPageChange: setAddPage,
            pageSize: MODAL_PAGE_SIZE,
            pageSizeOptions: [MODAL_PAGE_SIZE],
          }}
          onClose={closeAdd}
          onCancel={closeAdd}
          onSave={saveAdd}
        />
      </ModalOverlay>
      {af.elements}
    </div>
  );
}
