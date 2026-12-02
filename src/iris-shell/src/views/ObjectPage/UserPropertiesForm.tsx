import { useEffect, useRef, useState, type ReactNode } from 'react';
import { DetailsCard, type DetailsRow, type FormInputProps } from '@ars';
import { Banner } from '../../components/Banner/Banner.js';
import { Button } from '../../components/Button/Button.js';
import styles from './UserObjectPage.module.css';

export interface UserObjectData {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  displayName: string;
  initials: string;
  description: string;
  login: string;
  directory: string;
  email: string;
  status: string;
  objectId: string;
  location: string;
}

export interface UserObjectPatch {
  firstName: string;
  lastName: string;
  displayName: string;
  initials: string;
  description: string;
  login: string;
  directory: string;
}

type Errors = Partial<Record<keyof UserObjectPatch, string>>;

const USER_DIRECTORIES = ['@Entra1', '@O1D.Local'];
const REQUIRED: { key: keyof UserObjectPatch; label: string }[] = [
  { key: 'firstName', label: 'First name' },
  { key: 'lastName', label: 'Last name' },
  { key: 'displayName', label: 'Display name' },
  { key: 'login', label: 'User principal name' },
  { key: 'directory', label: 'Directory' },
];

function toDraft(data: UserObjectData): UserObjectPatch {
  const { firstName, lastName, displayName, initials, description, login, directory } = data;
  return { firstName, lastName, displayName, initials, description, login, directory };
}

export interface UserPropertiesFormProps {
  data: UserObjectData;
  editing: boolean;
  isLogonTaken: (login: string, directory: string) => boolean;
  onSave: (patch: UserObjectPatch) => void;
  onCancel: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

/** The shared Properties card and its edit/validation behavior for user pages and the edit side sheet. */
export function UserPropertiesForm({
  data,
  editing,
  isLogonTaken,
  onSave,
  onCancel,
  onEdit,
  onDelete,
  onDirtyChange,
}: UserPropertiesFormProps) {
  const [draft, setDraft] = useState<UserObjectPatch>(() => toDraft(data));
  const [errors, setErrors] = useState<Errors>({});
  const [bannerOpen, setBannerOpen] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const dirty = editing && JSON.stringify(draft) !== JSON.stringify(toDraft(data));
  const hasErrors = Object.values(errors).some(Boolean);

  useEffect(() => {
    setDraft(toDraft(data));
    setErrors({});
    setBannerOpen(false);
  }, [data.id, editing]);

  useEffect(() => {
    onDirtyChange?.(dirty);
  }, [dirty, onDirtyChange]);

  const set = (key: keyof UserObjectPatch) => (value: string) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: undefined } : current));
  };

  const save = () => {
    const next: Errors = {};
    for (const { key, label } of REQUIRED) {
      if (!draft[key].trim()) next[key] = `${label} is required.`;
    }
    if (!next.login && !next.directory && isLogonTaken(draft.login.trim(), draft.directory)) {
      next.login = 'User logon name already exists.';
    }
    if (Object.keys(next).length > 0) {
      setErrors(next);
      setBannerOpen(true);
      return;
    }
    onSave({
      firstName: draft.firstName.trim(),
      lastName: draft.lastName.trim(),
      displayName: draft.displayName.trim(),
      initials: draft.initials.trim(),
      description: draft.description,
      login: draft.login.trim(),
      directory: draft.directory,
    });
  };

  const locateError = () => {
    const field = cardRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    field?.scrollIntoView({ block: 'center' });
    field?.focus();
  };

  const rows: DetailsRow[] = [
    { label: 'First name', value: data.firstName },
    { label: 'Last name', value: data.lastName },
    { label: 'Display name', value: data.displayName },
    { label: 'User principal name', value: `${data.login}${data.directory}` },
    { label: 'Authorization information' },
    { label: 'Description', value: data.description },
  ];

  const fields: (FormInputProps | FormInputProps[])[] = [
    [
      { label: 'First name', required: true, value: draft.firstName, onChange: set('firstName'), error: errors.firstName, width: 280 },
      { label: 'Last name', required: true, value: draft.lastName, onChange: set('lastName'), error: errors.lastName, width: 280 },
    ],
    { label: 'Display name', required: true, value: draft.displayName, onChange: set('displayName'), error: errors.displayName, width: 280 },
    [
      { label: 'User principal name', required: true, value: draft.login, onChange: set('login'), error: errors.login, width: 280 },
      {
        label: 'Directory',
        required: true,
        select: true,
        options: USER_DIRECTORIES,
        value: draft.directory,
        onChange: set('directory'),
        error: errors.directory,
        width: 140,
      },
    ],
    { label: 'Initials', value: draft.initials, onChange: set('initials'), width: 70 },
    { label: 'Description', multiline: true, value: draft.description, onChange: set('description') },
  ];

  const actions: ReactNode =
    editing && onDelete ? (
      <div className={styles.actions}>
        <Button variant="danger-outline" size="s" onClick={onDelete}>
          Delete
        </Button>
        <Button variant="secondary" size="s" onClick={onCancel}>
          Cancel
        </Button>
        <Button size="s" onClick={save}>
          Save
        </Button>
      </div>
    ) : undefined;

  return (
    <div className={styles.stack} ref={cardRef}>
      {editing && bannerOpen && hasErrors && (
        <Banner
          tone="error"
          colored
          icon="Warning"
          title="Unable to save and continue"
          onDismiss={() => setBannerOpen(false)}
          actions={
            <>
              <Button size="s" onClick={locateError}>
                View
              </Button>
              <Button size="s" variant="secondary" onClick={() => setBannerOpen(false)}>
                Dismiss
              </Button>
            </>
          }
        >
          Locate fields with errors and resolve.
        </Banner>
      )}
      <DetailsCard
        title="Properties"
        helper="Manage identity and display names."
        editing={editing}
        rows={rows}
        fields={fields}
        actions={actions}
        onEdit={onEdit}
        onCancel={onCancel}
        onSave={save}
      />
    </div>
  );
}
