import { useState } from 'react';
import { AppShell } from '../AppShell/AppShell.js';
import { Button } from '../../components/Button/Button.js';
import { Icon } from '../../components/Icon/Icon.js';
import { Modal } from '../../components/Modal/Modal.js';
import { TextInput } from '../../components/TextInput/TextInput.js';
import { FormField } from '../../components/FormField/FormField.js';
import { useAppShell } from '../../lib/appShellContext.js';
import { navigate, type Route } from '../../lib/router.js';
import { showToast } from '../../lib/toastStore.js';
import { BrandingPage } from './BrandingPage.js';
import { ObjectEditor } from './ObjectEditor.js';
import { defaultCustomization, OBJECTS, readCustomization, writeCustomization, type CustomizationData } from './customizationData.js';
import styles from './CustomizationPage.module.css';

type CustomizationRoute = Extract<Route, { name: 'customization' | 'customizationSettings' | 'customizationObject' }>;

export function CustomizationPage({ route }: { route: CustomizationRoute }) {
  const { persona } = useAppShell();
  const [data, setData] = useState<CustomizationData | null>(() => {
    try {
      return readCustomization();
    } catch (error) {
      console.error('Unable to load customization prototype data', error);
      return null;
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [confirmation, setConfirmation] = useState('');
  const selected = route.name === 'customizationObject' ? OBJECTS.find((item) => item.id === route.params.id) : undefined;
  const isBranding = route.name === 'customizationSettings';
  const title = selected?.name ?? (isBranding ? 'Branding and appearance' : 'Forms and objects');

  const save = (next: CustomizationData): boolean => {
    try {
      writeCustomization(next);
      setData(next);
      setError(null);
      return true;
    } catch (cause) {
      console.error('Unable to save customization prototype data', cause);
      setError('Changes could not be saved in this browser. Your previous saved settings have not changed.');
      return false;
    }
  };
  const closeRestore = () => { setRestoreOpen(false); setConfirmation(''); };

  return (
    <AppShell
      breadcrumb={[{ label: 'Customization' }, ...(selected ? [{ label: 'Forms and objects', onClick: () => navigate('#/customization') }] : []), { label: title }]}
      activeGlobalItem={isBranding ? '#/customization/settings' : '#/customization'}
      showSecondarySidebar={false}
    >
      {persona?.id !== 'admin-user' ? (
        <div className={styles.page}><h1>Customization is unavailable</h1><p>Only the Infrastructure Admin can access customization.</p></div>
      ) : !data ? (
        <div className={styles.page}><p role="alert">Customization data could not be loaded from this browser.</p></div>
      ) : (
        <div className={styles.page}>
          {error && <p role="alert" className={styles.error}>{error}</p>}
          {isBranding ? <BrandingPage data={data} save={save} /> : selected ? (
            <ObjectEditor key={selected.id} object={selected} data={data} save={save} />
          ) : route.name === 'customizationObject' ? (
            <p role="alert">This customization object was not found.</p>
          ) : (
            <>
              <header>
                <h1 className={styles.heading}>Forms and objects</h1>
                <p className={styles.subtitle}>Customize object pages, forms and input fields.</p>
                <Button variant="ghost" iconLead="ArrowCounterClockwise" onClick={() => setRestoreOpen(true)}>Restore to default</Button>
              </header>
              <section className={styles.objectPages}>
                <TextInput iconLead="MagnifyingGlass" iconTrail="ArrowRight" aria-label="Search object pages" placeholder="Search by name, email, object ID etc." value={query} onChange={(event) => setQuery(event.target.value)} />
                <div className={styles.objectList}>
                  {OBJECTS.filter((item) => `${item.name} ${item.property}`.toLowerCase().includes(query.toLowerCase())).map((item) => (
                    <button key={item.id} type="button" className={styles.objectRow} onClick={() => navigate(`#/customization/objects/${item.id}`)}>
                      <span><Icon name={item.icon} size="24px" />{item.name}</span><span>{item.property}</span>
                    </button>
                  ))}
                </div>
              </section>
              <Modal open={restoreOpen} onClose={closeRestore} title="Restore Default" size="s" leadingIcon="Warning"
                subtitle="This will discard the results of all customization activities. Are you sure that you want to return the predefined set of commands?"
                footer={<><Button variant="secondary" onClick={closeRestore}>Cancel</Button><Button variant="danger-outline" disabled={confirmation !== 'RESTORE'} onClick={() => {
                  if (save(defaultCustomization())) { closeRestore(); showToast('Default customization restored'); }
                }}>Restore Default</Button></>}>
                <FormField label="Type the word “RESTORE” to confirm" required><TextInput value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></FormField>
              </Modal>
            </>
          )}
        </div>
      )}
    </AppShell>
  );
}
