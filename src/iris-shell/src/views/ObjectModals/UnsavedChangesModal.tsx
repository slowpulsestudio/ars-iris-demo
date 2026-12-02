import { ARSModalFormUnsaved } from '@ars';
import { ModalOverlay } from '../ModalOverlay/ModalOverlay.js';

export interface UnsavedChangesModalProps {
  open: boolean;
  /** Shows the confirmation above an open side sheet without replacing it. */
  aboveSideSheet?: boolean;
  /** Renders the confirmation content inside an existing side sheet. */
  insideSideSheet?: boolean;
  /** Cancel, the close button, Escape and the scrim: stay and review the changes. */
  onCancel: () => void;
  /** Discard the changes and carry on. */
  onConfirm: () => void;
}

/** UnsavedChangesModal — ARS_Modal_Form_Unsaved, shown before leaving a form with changes. */
export function UnsavedChangesModal({
  open,
  aboveSideSheet = false,
  insideSideSheet = false,
  onCancel,
  onConfirm,
}: UnsavedChangesModalProps) {
  const content = <ARSModalFormUnsaved onClose={onCancel} onCancel={onCancel} onConfirm={onConfirm} />;

  if (insideSideSheet) return open ? content : null;

  return (
    <ModalOverlay open={open} onClose={onCancel} label="Unsaved changes" aboveSideSheet={aboveSideSheet}>
      {content}
    </ModalOverlay>
  );
}
