import { useEffect, useRef, useState } from 'react';
import { SideSheet } from '../../components/SideSheet/SideSheet.js';
import { DeleteObjectModal } from '../ObjectModals/DeleteObjectModal.js';
import { UnsavedChangesModal } from '../ObjectModals/UnsavedChangesModal.js';
import { UserPropertiesForm, type UserObjectPatch } from '../ObjectPage/UserPropertiesForm.js';
import { toUserObjectData } from '../ObjectPage/userObjectData.js';
import { directoryOf, type User } from './mockUsers.js';

export interface UserEditSheetProps {
  open: boolean;
  user: User | null;
  isLogonTaken: (login: string, directory: string) => boolean;
  onSave: (id: string, patch: UserObjectPatch) => void;
  onDeleted: (id: string) => void;
  onClose: () => void;
}

/** The user's existing General Properties form, opened from the row's Properties action. */
export function UserEditSheet({ open, user, isLogonTaken, onSave, onDeleted, onClose }: UserEditSheetProps) {
  const lastUser = useRef(user);
  if (user) lastUser.current = user;
  const activeUser = user ?? lastUser.current;
  const [dirty, setDirty] = useState(false);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDirty(false);
    setDiscardOpen(false);
    setDeleteOpen(false);
  }, [open, user?.id]);

  const requestClose = () => {
    if (discardOpen || deleteOpen) return;
    if (dirty) {
      setDiscardOpen(true);
      return;
    }
    onClose();
  };

  const discard = () => {
    setDiscardOpen(false);
    setDirty(false);
    onClose();
  };

  const save = (patch: UserObjectPatch) => {
    if (!activeUser) return;
    onSave(activeUser.id, patch);
    setDirty(false);
    onClose();
  };

  return (
    <>
      <SideSheet
        open={open}
        onClose={requestClose}
        covered={discardOpen || deleteOpen}
        title="Edit user"
        subtitle={activeUser?.details.displayName}
      >
        {open && activeUser && (
          <UserPropertiesForm
            key={activeUser.id}
            data={toUserObjectData(activeUser)}
            editing
            isLogonTaken={isLogonTaken}
            onSave={save}
            onCancel={requestClose}
            onDelete={() => setDeleteOpen(true)}
            onDirtyChange={setDirty}
          />
        )}
      </SideSheet>
      <UnsavedChangesModal
        open={discardOpen}
        aboveSideSheet
        onCancel={() => setDiscardOpen(false)}
        onConfirm={discard}
      />
      {activeUser && (
        <DeleteObjectModal
          open={deleteOpen}
          aboveSideSheet
          onClose={() => setDeleteOpen(false)}
          objectClass="User"
          name={activeUser.details.displayName}
          location={directoryOf(activeUser).slice(1)}
          onDeleted={() => {
            onDeleted(activeUser.id);
            setDirty(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
