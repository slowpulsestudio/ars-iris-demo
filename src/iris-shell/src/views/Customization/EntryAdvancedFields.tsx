import { Button } from '../../components/Button/Button.js';
import { Checkbox } from '../../components/Checkbox/Checkbox.js';
import { FormField } from '../../components/FormField/FormField.js';
import { TextInput } from '../../components/TextInput/TextInput.js';
import { showToast } from '../../lib/toastStore.js';
import { DEFAULT_ADVANCED, type Entry } from './customizationData.js';
import styles from './CustomizationPage.module.css';

type Props = {
  entry: Entry;
  onChange: (entry: Entry) => void;
};

/** Figma "Entry editing details" Advanced tab. */
export function EntryAdvancedFields({ entry, onChange }: Props) {
  const advanced = { ...DEFAULT_ADVANCED, ...entry.advanced };
  const patch = (next: Partial<typeof advanced>) => onChange({ ...entry, advanced: { ...advanced, ...next } });
  return (
    <div className={styles.formStack}>
      <FormField label="Syntax" helperText="This entry provides a list of objects that are identified by the distinguished names found in the attribute linked to the entry. You can specify which properties of those objects you want the list to display.">
        <TextInput value={advanced.syntax} onChange={(event) => patch({ syntax: event.target.value })} />
      </FormField>
      <Checkbox label="Multivalued" checked={advanced.multivalued} onChange={(multivalued) => patch({ multivalued })} />
      <FormField label="Columns">
        <TextInput value={entry.columns ?? ''} onChange={(event) => onChange({ ...entry, columns: event.target.value })} />
      </FormField>
      <FormField label="Object box behavior" helperText="Use the options below to adjust the behavior of the Select Object dialog box, which is intended to add list items to the list of objects represented by this entry.">
        <div className={styles.checkGroup}>
          <Checkbox label="Populate list view when the dialog box opens" checked={advanced.populateListView} onChange={(populateListView) => patch({ populateListView })} />
          <Checkbox label={'Display the "Find in" field'} checked={advanced.displayFindIn} onChange={(displayFindIn) => patch({ displayFindIn })} />
          <Checkbox label="Allow users to change the “Find in” field" checked={advanced.allowChangeFindIn} disabled={!advanced.displayFindIn} onChange={(allowChangeFindIn) => patch({ allowChangeFindIn })} />
          <Checkbox label={'Display the "Object name" field'} checked={advanced.displayObjectName} onChange={(displayObjectName) => patch({ displayObjectName })} />
          <Checkbox label="Use the attribute scope query (ASQ)" checked={advanced.useAsq} onChange={(useAsq) => patch({ useAsq })} />
        </div>
      </FormField>
      <div className={styles.findIn}>
        <FormField label="“Find in” default setting">
          <TextInput value={advanced.findInDefault} onChange={(event) => patch({ findInDefault: event.target.value })} />
        </FormField>
        <Button variant="ghost" iconLead="FolderOpen" onClick={() => showToast('Browsing for objects is not available in this prototype')}>Browse for objects</Button>
      </div>
    </div>
  );
}
