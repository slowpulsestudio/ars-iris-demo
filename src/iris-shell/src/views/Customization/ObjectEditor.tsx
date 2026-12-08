import { useState } from 'react';
import { ARSNewObjectContent, ARSNewObjectTemplate, FormInput } from '@ars';
import { Button } from '../../components/Button/Button.js';
import { Checkbox } from '../../components/Checkbox/Checkbox.js';
import { FormField } from '../../components/FormField/FormField.js';
import { Icon } from '../../components/Icon/Icon.js';
import { IconButton } from '../../components/IconButton/IconButton.js';
import { SideSheet } from '../../components/SideSheet/SideSheet.js';
import { Tabs } from '../../components/Tabs/Tabs.js';
import { TextInput } from '../../components/TextInput/TextInput.js';
import { navigate } from '../../lib/router.js';
import { showToast } from '../../lib/toastStore.js';
import { ModalOverlay } from '../ModalOverlay/ModalOverlay.js';
import { EntryAdvancedFields } from './EntryAdvancedFields.js';
import { GROUP_TABS, USER_TABS, reorderEntries, type CustomizationData, type CustomizationObject, type Entry } from './customizationData.js';
import styles from './CustomizationPage.module.css';

interface Props {
  object: CustomizationObject;
  data: CustomizationData;
  save: (data: CustomizationData) => boolean;
}

const EMPTY: Entry = { id: '', name: '', property: '', type: 'Auto', description: '', tooltip: '', singleValue: false, readOnly: false, columns: '', searchFilter: '', labelNextToEntry: false };
const STEPS = [{ id: 'managed-property', label: 'Managed Property' }, { id: 'properties', label: 'Properties' }];
const GUIDE = 'Create a new entry for this object form. Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur.';

export function ObjectEditor({ object, data, save }: Props) {
  const [tab, setTab] = useState('General');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Entry | null>(null);
  const [creating, setCreating] = useState(false);
  const [step, setStep] = useState(1);
  const [settingsTab, setSettingsTab] = useState('General');
  const [submitted, setSubmitted] = useState(false);
  const [dragged, setDragged] = useState<string | null>(null);
  const [showAllProperties, setShowAllProperties] = useState(false);
  const [showLdapNames, setShowLdapNames] = useState(false);
  const tabs = object.id === 'user' ? USER_TABS : object.id === 'group' ? GROUP_TABS : ['General'];
  const entries = data.entries[object.id]?.[tab] ?? [];
  const filtered = entries.filter((entry) => `${entry.name} ${entry.property}`.toLowerCase().includes(query.toLowerCase()));
  const properties = [
    { property: 'edsva-MSExch-AcceptMessagesOnlyForm', name: 'edsva-MSExch-AcceptMessagesOnlyForm' },
    ...(showAllProperties ? Object.values(data.entries[object.id] ?? {}).flat() : []),
  ].filter((item, index, all) => all.findIndex((other) => other.property === item.property) === index);
  const propertyLabel = (item: { name: string; property: string }) => showLdapNames ? item.property : item.name;
  const selectedProperty = properties.find((item) => item.property === editing?.property);

  const saveEntries = (next: Entry[]) => save({
    ...data,
    entries: { ...data.entries, [object.id]: { ...data.entries[object.id], [tab]: next } },
  });
  const move = (id: string, position: number) => {
    const next = reorderEntries(entries, id, position);
    return next ? saveEntries(next) : false;
  };
  const openNew = () => {
    setEditing({ ...EMPTY, id: crypto.randomUUID() });
    setSubmitted(false);
    setStep(1);
    setShowAllProperties(false);
    setShowLdapNames(false);
    setCreating(true);
  };
  const closeEditor = () => { setEditing(null); setCreating(false); setSubmitted(false); setSettingsTab('General'); };
  const commit = () => {
    if (!editing) return;
    setSubmitted(true);
    if (!editing.name.trim() || !editing.tooltip.trim() || !editing.property.trim()) return;
    const exists = entries.some((entry) => entry.id === editing.id);
    const next = exists ? entries.map((entry) => entry.id === editing.id ? editing : entry) : [...entries, editing];
    if (saveEntries(next)) { closeEditor(); showToast(exists ? 'Entry saved' : 'Entry added'); }
  };
  const fields = editing && (
    <div className={creating ? styles.creationFields : styles.formStack}>
      <FormField label="Entry Name" required error={submitted && !editing.name.trim() ? 'Enter an entry name.' : undefined}>
        <TextInput value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} />
      </FormField>
      <FormField label="Entry description"><TextInput value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></FormField>
      <FormField label="Entry ToolTip" required error={submitted && !editing.tooltip.trim() ? 'Enter a tooltip.' : undefined}>
        <TextInput value={editing.tooltip} onChange={(event) => setEditing({ ...editing, tooltip: event.target.value })} />
      </FormField>
      <FormInput label="Entry type" select options={['Auto', 'Text', 'Number', 'Boolean', 'Date']} value={editing.type} onChange={(type) => setEditing({ ...editing, type })} />
      <FormField label="Property:" error={submitted && !editing.property.trim() ? 'Enter a property.' : undefined}>
        <TextInput value={editing.property} readOnly={creating} onChange={(event) => setEditing({ ...editing, property: event.target.value })} />
      </FormField>
      {creating && <>
        <FormField label="Columns"><TextInput value={editing.columns ?? ''} onChange={(event) => setEditing({ ...editing, columns: event.target.value })} /></FormField>
        <FormField label="Search filter"><TextInput value={editing.searchFilter ?? ''} onChange={(event) => setEditing({ ...editing, searchFilter: event.target.value })} /></FormField>
      </>}
      <Checkbox label="Treat as single-valued" checked={editing.singleValue} onChange={(value) => setEditing({ ...editing, singleValue: value })} />
      <Checkbox label="Read only" checked={editing.readOnly} onChange={(value) => setEditing({ ...editing, readOnly: value })} />
      {creating && <Checkbox label="Label next to entry" checked={editing.labelNextToEntry ?? false} onChange={(value) => setEditing({ ...editing, labelNextToEntry: value })} />}
    </div>
  );
  return (
    <>
      <div className={styles.objectHeader}>
        <IconButton icon="ArrowLeft" ariaLabel="Back to Forms and objects" onClick={() => navigate('#/customization')} />
        <Icon name="FolderSimple" size="24px" />
        <div><h1 className={styles.heading}>{object.name}</h1><p className={styles.subtitle}>Form</p></div>
      </div>
      <Tabs items={tabs.map((value) => ({ value, label: value }))} value={tab} onChange={setTab} ariaLabel={`${object.name} sections`} />
      <div className={styles.toolbar}>
        <TextInput className={styles.search} iconLead="MagnifyingGlass" aria-label="Search entries" placeholder="Search by entry name" value={query} onChange={(event) => setQuery(event.target.value)} />
        <Button iconLead="Plus" onClick={openNew}>Add entry</Button>
      </div>
      <div className={styles.tableWrap}>
        <table className={styles.table} aria-label={`${object.name} entries`}>
          <thead><tr><th scope="col"><span className={styles.srOnly}>Order</span></th><th scope="col">Entry Name</th><th scope="col">Property</th><th scope="col">Entry Type</th><th scope="col"><span className={styles.srOnly}>Actions</span></th></tr></thead>
          <tbody>
            {filtered.map((entry) => {
              const position = entries.findIndex((item) => item.id === entry.id) + 1;
              return (
                <tr key={entry.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (dragged) move(dragged, position); setDragged(null); }}>
                  <td className={styles.orderCell}>
                    <button className={styles.dragHandle} type="button" draggable aria-label={`Move ${entry.name}. Press Alt and up or down to reorder.`} onDragStart={() => setDragged(entry.id)} onDragEnd={() => setDragged(null)} onKeyDown={(event) => {
                      if (event.altKey && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) { event.preventDefault(); move(entry.id, position + (event.key === 'ArrowUp' ? -1 : 1)); }
                    }}><Icon name="DotsSixVertical" size="16px" /></button>
                    <PositionInput key={`${entry.id}-${position}`} position={position} max={entries.length} name={entry.name} onMove={(value) => move(entry.id, value)} />
                  </td>
                  <td><button type="button" className={styles.entryLink} onClick={() => { setEditing({ ...entry }); setSubmitted(false); }}><Icon name="FolderSimpleStar" size="16px" />{entry.name}</button></td>
                  <td>{entry.property}</td><td>{entry.type}</td>
                  <td><IconButton icon="XCircle" ariaLabel={`Remove ${entry.name}`} onClick={() => {
                    if (saveEntries(entries.filter((item) => item.id !== entry.id))) showToast('Entry removed');
                  }} /></td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={5}>No entries are configured for this section.</td></tr>}
          </tbody>
        </table>
      </div>
      <SideSheet open={!!editing && !creating} title={editing?.name || 'Entry details'} onClose={closeEditor}
        footer={<><Button variant="secondary" onClick={closeEditor}>Cancel</Button><Button onClick={commit}>Save</Button></>}>
        <Tabs items={[{ value: 'General', label: 'General' }, { value: 'Advanced', label: 'Advanced' }]} value={settingsTab} onChange={setSettingsTab} ariaLabel="Entry settings" />
        {settingsTab === 'General' ? fields : editing && <EntryAdvancedFields entry={editing} onChange={setEditing} />}
      </SideSheet>
      <ModalOverlay open={creating} onClose={closeEditor} label="Create New Entry">
        <ARSNewObjectTemplate title="Create New Entry" location={object.name} steps={STEPS} activeIndex={step - 1}
          footerVariant={step === 2 ? '2' : editing?.property.trim() ? '1_complete' : '1'}
          ctaLabel={step === 2 ? 'Save' : undefined} onClose={closeEditor} onBack={() => setStep(1)}
          showBack={step === 2}
          onContinue={step === 1 ? () => setStep(2) : commit}>
          <ARSNewObjectContent className={styles.creationLayout} heading="Create new entry" description={GUIDE}>
            {step === 1 && editing ? <div className={styles.creationFields}>
              <FormInput label="Property" required info="More information" select placeholder="Select a property for this entry......"
                value={selectedProperty ? propertyLabel(selectedProperty) : editing.property}
                options={properties.map(propertyLabel)}
                onChange={(label) => {
                  const property = properties.find((item) => propertyLabel(item) === label)?.property;
                  if (!property) {
                    console.error('Selected customization property was not found', label);
                    return;
                  }
                  const name = property.replace(/^edsva-/, '').replace(/([A-Z])/g, ' $1').trim();
                  setEditing({ ...editing, property, name, tooltip: name });
                }} />
              <Checkbox label="Show all possible properties" checked={showAllProperties} onChange={setShowAllProperties} />
              <Checkbox label="Show LDAP display names" checked={showLdapNames} onChange={setShowLdapNames} />
            </div> : fields ?? <div />}
          </ARSNewObjectContent>
        </ARSNewObjectTemplate>
      </ModalOverlay>
    </>
  );
}

function PositionInput({ position, max, name, onMove }: { position: number; max: number; name: string; onMove: (position: number) => boolean }) {
  const [value, setValue] = useState(String(position));
  const [invalid, setInvalid] = useState(false);
  const apply = () => {
    const next = Number(value);
    if (!value.trim() || !Number.isInteger(next) || next < 1 || next > max) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    if (!onMove(next)) setValue(String(position));
  };
  return <span>
    <input className={styles.position} type="number" min={1} max={max} aria-label={`Order position for ${name}`} aria-invalid={invalid || undefined} value={value}
      onChange={(event) => { setValue(event.target.value); setInvalid(false); }} onBlur={apply}
      onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
    {invalid && <span className={styles.error} role="alert">Enter a number from 1 to {max}.</span>}
  </span>;
}
