import { useEffect, useRef, useState } from 'react';
import { SideSheet } from '../../components/SideSheet/SideSheet.js';
import { DeleteObjectModal } from '../ObjectModals/DeleteObjectModal.js';
import { UnsavedChangesModal } from '../ObjectModals/UnsavedChangesModal.js';
import { UserPropertiesForm, type UserObjectPatch } from '../ObjectPage/UserPropertiesForm.js';
import { toUserObjectData } from '../ObjectPage/userObjectData.js';
import { directoryOf, type User } from './mockUsers.js';
import styles from './UserEditSheet.module.css';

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
  const [deletePhase, setDeletePhase] = useState<'confirm' | 'load' | 'success'>('confirm');
  const formRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const wasConfirmationOpen = useRef(false);

  useEffect(() => {
    if (!open) return;
    setDirty(false);
    setDiscardOpen(false);
    setDeleteOpen(false);
    setDeletePhase('confirm');
  }, [open, user?.id]);

  useEffect(() => {
    if (!open) {
      wasConfirmationOpen.current = false;
      return undefined;
    }
    if (!discardOpen && !deleteOpen) {
      if (!wasConfirmationOpen.current) return undefined;
      wasConfirmationOpen.current = false;
      const frame = requestAnimationFrame(() => {
        formRef.current
          ?.querySelector<HTMLElement>('input:not([disabled]), button:not([disabled]), select:not([disabled])')
          ?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }
    wasConfirmationOpen.current = true;
    const frame = requestAnimationFrame(() => {
      const target = deleteOpen && deletePhase === 'confirm'
        ? confirmationRef.current?.querySelector<HTMLInputElement>('input:not([disabled])')
        : confirmationRef.current?.querySelector<HTMLButtonElement>('button:not([disabled])');
      target?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open, discardOpen, deleteOpen, deletePhase]);

  const completeDelete = () => {
    if (!activeUser) return;
    onDeleted(activeUser.id);
    setDirty(false);
    setDiscardOpen(false);
    setDeleteOpen(false);
    setDeletePhase('confirm');
    onClose();
  };

  const requestClose = () => {
    if (discardOpen) {
      setDiscardOpen(false);
      return;
    }
    if (deleteOpen) {
      if (deletePhase === 'load') return;
      if (deletePhase === 'success') {
        completeDelete();
        return;
      }
      setDeleteOpen(false);
      return;
    }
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
        title="Edit user"
        subtitle={activeUser?.details.displayName}
        ariaLabel={discardOpen ? 'Unsaved changes' : deleteOpen ? 'Delete User' : undefined}
      >
        {open && activeUser && (
          <>
            <div ref={formRef} hidden={discardOpen || deleteOpen}>
              <UserPropertiesForm
                key={activeUser.id}
                data={toUserObjectData(activeUser)}
                editing
                isLogonTaken={isLogonTaken}
                onSave={save}
                onCancel={requestClose}
                onDelete={() => {
                  setDeletePhase('confirm');
                  setDeleteOpen(true);
                }}
                onDirtyChange={setDirty}
              />
            </div>
            {(discardOpen || deleteOpen) && (
              <div ref={confirmationRef} className={styles.confirmationStage}>
                {discardOpen ? (
                  <UnsavedChangesModal
                    open
                    insideSideSheet
                    onCancel={() => setDiscardOpen(false)}
                    onConfirm={discard}
                  />
                ) : (
                  <DeleteObjectModal
                    open
                    insideSideSheet
                    onClose={() => setDeleteOpen(false)}
                    onPhaseChange={setDeletePhase}
                    objectClass="User"
                    name={activeUser.details.displayName}
                    location={directoryOf(activeUser).slice(1)}
                    onDeleted={completeDelete}
                  />
                )}
              </div>
            )}
          </>
        )}
      </SideSheet>
    </>
  );
}
