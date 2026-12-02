import { useEffect, useMemo, useState } from 'react';
import {
  ARSOverviewTemplate,
  ARSPageMenu,
  ARSUserPage,
  USER_OBJECT_ACTIONS,
  USER_PAGE_TABS,
  type ARSOverviewData,
} from '@ars';
import { AppShell } from '../AppShell/AppShell.js';
import { useAppShell } from '../../lib/appShellContext.js';
import { setHashParams, useHashParam, useHashTab } from '../../lib/hashState.js';
import { navigate, setNavigationGuard } from '../../lib/router.js';
import { showToast } from '../../lib/toastStore.js';
import { useAnchoredMenu } from '../../lib/useAnchoredMenu.js';
import { ComingSoon } from '../ComingSoon/ComingSoon.js';
import { photoFor } from '../../lib/userPhotos.js';
import type { Crumb } from '../../components/AppHeader/AppHeader.js';
import { ResetPasswordModal } from '../ObjectModals/ResetPasswordModal.js';
import { DeleteObjectModal } from '../ObjectModals/DeleteObjectModal.js';
import { UnsavedChangesModal } from '../ObjectModals/UnsavedChangesModal.js';
import { MoveObjectSheet } from '../MoveObjectSheet/MoveObjectSheet.js';
import { withoutMove } from '../../lib/entraRules.js';
import { UserDetailsTab } from './UserDetailsTab.js';
import { UserMembershipsTab } from './UserMembershipsTab.js';
import { UserRolesTab } from './UserRolesTab.js';
import { useUserMemberships } from '../../lib/userMemberships.js';
import { userRoleCount } from '../../lib/userRoles.js';
import { useLeaveGuard } from '../../lib/useLeaveGuard.js';
import { UserPropertiesForm, type UserObjectData, type UserObjectPatch } from './UserPropertiesForm.js';

export type { UserObjectData, UserObjectPatch } from './UserPropertiesForm.js';

export const USER_DIRECTORIES = ['@Entra1', '@O1D.Local'];

const TAB_OVERVIEW = 'Overview';
const TAB_GENERAL = 'General';
const TAB_DETAILS = 'User Details';

/** Stable pseudo-counts for the overview tiles, since the data has none. */
function tileCount(id: string, salt: number, max: number): string {
  let h = salt;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return String(h % max);
}

/** The totals shown on the Overview cards and on the Memberships and Roles tab labels, so they always agree. */
function userCounts(id: string, memberships: number): { memberships: string; roles: string } {
  return { memberships: String(memberships), roles: String(userRoleCount(id)) };
}

/** The user tabs with this user's totals: Figma's "Memberships (8)" is a sample count. */
function userTabs(counts: { memberships: string; roles: string }): string[] {
  return USER_PAGE_TABS.map((t) =>
    t.startsWith('Memberships') ? `Memberships (${counts.memberships})` : t === 'Roles' ? `Roles (${counts.roles})` : t,
  );
}

/** `openTab` opens the tab a card's number counts, by its label without the count. */
function overviewFor(
  data: UserObjectData,
  counts: { memberships: string; roles: string },
  openTab: (name: 'Memberships' | 'Roles') => void,
): ARSOverviewData {
  return {
    profile: {
      name: data.name,
      email: data.email,
      avatarSrc: photoFor(data.name),
      badges: [
        { label: 'Member', tone: 'neutral' },
        { label: data.status, tone: data.status.toLowerCase() === 'active' ? 'success' : 'neutral' },
      ],
    },
    details: [
      [{ label: 'User principal name', value: `${data.login}${data.directory}` }],
      [{ label: 'Object ID', value: data.objectId }],
      [
        { label: 'Created on', value: '12 Jan, 2024' },
        { label: 'Last sign-in', value: '12 Jan, 2024' },
      ],
    ],
    stats: [
      { label: 'Group memberships', value: counts.memberships, onClick: () => openTab('Memberships') },
      { label: 'Applications', value: tileCount(data.id, 5, 40) },
      { label: 'Assigned roles', value: counts.roles, onClick: () => openTab('Roles') },
      { label: 'Assigned licenses', value: tileCount(data.id, 11, 8) },
    ],
  };
}

export interface UserObjectPageProps {
  breadcrumb: Crumb[];
  data: UserObjectData;
  /** Whether another user already has this user principal name. */
  isLogonTaken: (login: string, directory: string) => boolean;
  onSave: (patch: UserObjectPatch) => void;
  /** Called after the user is deleted and the delete modal is closed. */
  onDeleted: () => void;
  onBack: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  /** Folder to open the Move side sheet at; omit for a user outside the tree. */
  currentNodeId?: string | null;
  /** Whether the user can move to the folder `destId`. */
  canMoveTo: (destId: string) => boolean;
  /** Called when the user chooses Move in the side sheet. */
  onMove: (destId: string) => void;
}

/**
 * UserObjectPage — a user's page (ARS_User_Page): header, tabs, the Overview
 * (ARS_Overview_Template) or the Properties card in read or edit mode, and
 * Object Management.
 */
export function UserObjectPage({
  breadcrumb,
  data,
  isLogonTaken,
  onSave,
  onDeleted,
  onBack,
  onPrevious,
  onNext,
  isFavorite,
  onToggleFavorite,
  currentNodeId,
  canMoveTo,
  onMove,
}: UserObjectPageProps) {
  const { setAiOpen } = useAppShell();
  const pageMenu = useAnchoredMenu();
  // The tab, the card being edited and the open dialog live in the address (?tab=general&edit=general&dialog=delete).
  const memberships = useUserMemberships(data.id);
  const counts = userCounts(data.id, memberships.length);
  const tabs = useMemo(() => userTabs(counts), [counts.memberships, counts.roles]);
  const [tab, setTab] = useHashTab(tabs);
  const [editParam] = useHashParam('edit');
  const [dialog] = useHashParam('dialog');
  const editing = editParam === 'general';
  const resetOpen = dialog === 'reset-password';
  const deleteOpen = dialog === 'delete';
  const moveOpen = dialog === 'move';
  const closeDialog = () => setHashParams({ dialog: null });
  const [generalDirty, setGeneralDirty] = useState(false);
  // Unsaved changes in the User Details cards.
  const [detailsDirty, setDetailsDirty] = useState(false);

  const dirty = detailsDirty || generalDirty;
  const directoryName = data.directory.replace(/^@/, '');
  // Entra has no location, so an Entra user has no Move.
  const entraUser = /^@Entra/.test(data.directory);

  // Leaving a form with changes asks first.
  const guard = useLeaveGuard(dirty, () => {
    setDetailsDirty(false);
    setGeneralDirty(false);
    cancelEditing();
  });
  const { leave } = guard;

  // A different object or an edit-mode change clears the page's pending form guard.
  useEffect(() => {
    setGeneralDirty(false);
  }, [data.id, editing]);

  const startEditing = () => {
    setHashParams({ tab: 'general', edit: 'general', dialog: null });
  };

  const cancelEditing = () => {
    setHashParams({ edit: null });
  };

  // ⌘E / Ctrl+E starts editing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'e') return;
      const target = e.target as HTMLElement | null;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
      e.preventDefault();
      startEditing();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const save = (patch: UserObjectPatch) => {
    onSave(patch);
    cancelEditing();
    showToast('Successfully updated User', {
      supportingText: `Successfully updated properties for User ${patch.displayName}`,
      viewHref: window.location.hash,
    });
  };

  const renderContent = () => {
    if (tab === TAB_OVERVIEW) {
      const openTab = (name: 'Memberships' | 'Roles') => {
        const target = tabs.find((t) => t.startsWith(name));
        if (target) leave(() => setTab(target));
      };
      return <ARSOverviewTemplate data={overviewFor(data, counts, openTab)} />;
    }
    if (tab === TAB_DETAILS) {
      return (
        <UserDetailsTab
          key={data.id}
          userId={data.id}
          email={data.email}
          onDirtyChange={setDetailsDirty}
          requestLeave={leave}
        />
      );
    }
    if (tab.startsWith('Memberships')) return <UserMembershipsTab userId={data.id} userName={data.displayName} />;
    if (tab.startsWith('Roles')) return <UserRolesTab userId={data.id} />;
    if (tab !== TAB_GENERAL) return <ComingSoon label={tab} />;
    return (
      <UserPropertiesForm
        data={data}
        editing={editing}
        isLogonTaken={isLogonTaken}
        onSave={save}
        onCancel={() => leave(cancelEditing)}
        onEdit={startEditing}
        onDirtyChange={setGeneralDirty}
      />
    );
  };

  const onAction = (label: string) => {
    if (label === 'Reset password') setHashParams({ dialog: 'reset-password' });
    if (label === 'Delete') setHashParams({ dialog: 'delete' });
    if (label === 'Move') setHashParams({ dialog: 'move' });
  };

  return (
    <AppShell breadcrumb={breadcrumb}>
      <ARSUserPage
        title={data.displayName}
        objectClass="User"
        objectName={data.location}
        tab={tab}
        tabs={tabs}
        tabsLabel="User sections"
        onTabChange={(next) => leave(() => setTab(next))}
        actionGroups={withoutMove(USER_OBJECT_ACTIONS('Revoke sessions'), entraUser)}
        hideActions={tab.startsWith('Memberships')}
        onBack={onBack}
        onNextItem={onNext}
        onPreviousItem={onPrevious}
        onMore={pageMenu.openAt}
        onAction={onAction}
      >
        {renderContent()}
      </ARSUserPage>

      <ARSPageMenu
        {...pageMenu.menuProps}
        onAction={(label) => {
          if (label === 'Add to Favorites') onToggleFavorite();
          if (label === 'Ask AI') setAiOpen(true);
        }}
      />

      <ResetPasswordModal
        open={resetOpen}
        onClose={closeDialog}
        user={{ name: data.displayName }}
        location={directoryName}
        entra={entraUser}
      />
      <DeleteObjectModal
        open={deleteOpen}
        onClose={closeDialog}
        objectClass="User"
        name={data.displayName}
        location={directoryName}
        onDeleted={onDeleted}
      />
      <UnsavedChangesModal open={guard.open} onCancel={guard.cancel} onConfirm={guard.confirm} />
      <MoveObjectSheet
        open={moveOpen}
        onClose={closeDialog}
        objects={[{ id: data.id, name: data.displayName }]}
        objectType="User"
        currentNodeId={currentNodeId}
        canMoveTo={canMoveTo}
        onMove={(destId) => {
          closeDialog();
          leave(() => onMove(destId));
        }}
      />
    </AppShell>
  );
}
