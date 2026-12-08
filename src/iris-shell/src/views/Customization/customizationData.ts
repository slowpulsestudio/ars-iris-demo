export interface CustomizationObject {
  id: string;
  name: string;
  property: string;
  icon: string;
}

export interface EntryAdvanced {
  syntax: string;
  multivalued: boolean;
  populateListView: boolean;
  displayFindIn: boolean;
  allowChangeFindIn: boolean;
  displayObjectName: boolean;
  useAsq: boolean;
  findInDefault: string;
}

export const DEFAULT_ADVANCED: EntryAdvanced = {
  syntax: '', multivalued: false, populateListView: false, displayFindIn: false,
  allowChangeFindIn: false, displayObjectName: false, useAsq: false, findInDefault: '',
};

export interface Entry {
  id: string;
  name: string;
  property: string;
  type: string;
  description: string;
  tooltip: string;
  singleValue: boolean;
  readOnly: boolean;
  columns?: string;
  searchFilter?: string;
  labelNextToEntry?: boolean;
  advanced?: EntryAdvanced;
}

export const OBJECTS: CustomizationObject[] = [
  { id: 'active-directory', name: 'Active Directory', property: 'edsDomainsCollection', icon: 'FolderSimple' },
  { id: 'automation-workflow', name: 'Automation Workflow', property: 'edsAutomationWorkflowDefinition', icon: 'TreeView' },
  { id: 'builtin-domain', name: 'builtinDomain', property: 'builtinDomain', icon: 'FolderSimple' },
  { id: 'computer', name: 'Computer', property: 'computer', icon: 'Devices' },
  { id: 'contact', name: 'Contact', property: 'contact', icon: 'IdentificationCard' },
  { id: 'container', name: 'Container', property: 'container', icon: 'FolderSimple' },
  { id: 'container-ad-lds', name: 'Container (AD LDS Object)', property: 'container', icon: 'FolderSimple' },
  { id: 'default', name: 'default', property: 'Default', icon: 'FolderSimple' },
  { id: 'device', name: 'Device', property: 'edsDevice', icon: 'Devices' },
  { id: 'domain', name: 'Domain', property: 'domainDNS', icon: 'FolderSimple' },
  { id: 'domain-ad-lds', name: 'domainDNS (AD LDS Object)', property: 'domainDNS', icon: 'FolderSimple' },
  { id: 'adam-instances', name: 'edsADAMInstancesCollection (AD LDS Object)', property: 'edsADAMInstancesCollection', icon: 'FolderSimple' },
  { id: 'azure-application', name: 'edsAzureApplication', property: 'edsAzureApplication', icon: 'Browsers' },
  { id: 'group', name: 'Group Properties', property: 'group', icon: 'UsersThree' },
  { id: 'user', name: 'User Properties', property: 'user', icon: 'FolderSimple' },
];

function entry(name: string, property: string): Entry {
  return { id: property, name, property, type: 'Auto', description: '', tooltip: name, singleValue: false, readOnly: false };
}

export const DEFAULT_ENTRIES: Record<string, Record<string, Entry[]>> = {
  user: {
    General: [
      entry('First name', 'givenName'), entry('Last name', 'sn'), entry('Initials', 'initials'),
      entry('Display name', 'displayName'), entry('Description', 'description'),
      entry('Office', 'physicalDeliveryOfficeName'), entry('Telephone number', 'telephoneNumber'),
      entry('Mobile', 'mobile'), entry('E-Mail', 'mail'), entry('Webpage', 'wWWHomePage'),
    ],
  },
  group: {
    General: [
      entry('Display name', 'displayName'), entry('Description', 'description'),
      entry('Group scope', 'groupScope'), entry('Group type', 'groupType'),
    ],
  },
};

export const USER_TABS = [
  'General', 'Address', 'Account', 'Telephones', 'Organization', 'Profile',
  'Managed By', 'Picture', 'Published certificates', 'Objects details',
];
export const GROUP_TABS = ['General', 'Members', 'Managed By'];

export interface Branding {
  productLink: string;
  companyLink: string;
  productLogo: string;
  companyLogo: string;
  siteIcon: string;
  userFormat: string;
  hidePath: boolean;
  color: string;
  theme: 'Light' | 'Dark' | 'High Contrast';
}

export const DEFAULT_BRANDING: Branding = {
  productLink: '', companyLink: '', productLogo: '', companyLogo: '', siteIcon: '',
  userFormat: '@{1}@', hidePath: false, color: '#00A6F4', theme: 'Light',
};

export interface CustomizationData {
  entries: Record<string, Record<string, Entry[]>>;
  branding: Branding;
  publishedBranding: Branding;
}

const STORAGE_KEY = 'ars.customization.prototype';

export function defaultCustomization(): CustomizationData {
  return {
    entries: structuredClone(DEFAULT_ENTRIES),
    branding: { ...DEFAULT_BRANDING },
    publishedBranding: { ...DEFAULT_BRANDING },
  };
}

export function readCustomization(): CustomizationData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultCustomization();
  const parsed: unknown = JSON.parse(raw);
  if (!isCustomizationData(parsed)) throw new Error('Invalid customization prototype data');
  return parsed;
}

export function writeCustomization(data: CustomizationData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isBranding(value: unknown): value is Branding {
  if (!isRecord(value)) return false;
  return ['productLink', 'companyLink', 'productLogo', 'companyLogo', 'siteIcon', 'userFormat', 'color']
    .every((key) => typeof value[key] === 'string') &&
    typeof value.hidePath === 'boolean' &&
    (value.theme === 'Light' || value.theme === 'Dark' || value.theme === 'High Contrast');
}

function isAdvanced(value: unknown): value is EntryAdvanced {
  if (!isRecord(value)) return false;
  return (['syntax', 'findInDefault'] as const).every((key) => typeof value[key] === 'string') &&
    (['multivalued', 'populateListView', 'displayFindIn', 'allowChangeFindIn', 'displayObjectName', 'useAsq'] as const)
      .every((key) => typeof value[key] === 'boolean');
}

function isEntry(value: unknown): value is Entry {
  if (!isRecord(value)) return false;
  return ['id', 'name', 'property', 'type', 'description', 'tooltip']
    .every((key) => typeof value[key] === 'string') &&
    typeof value.singleValue === 'boolean' && typeof value.readOnly === 'boolean' &&
    (value.columns === undefined || typeof value.columns === 'string') &&
    (value.searchFilter === undefined || typeof value.searchFilter === 'string') &&
    (value.labelNextToEntry === undefined || typeof value.labelNextToEntry === 'boolean') &&
    (value.advanced === undefined || isAdvanced(value.advanced));
}

function isCustomizationData(value: unknown): value is CustomizationData {
  if (!isRecord(value) || !isRecord(value.entries) || !isBranding(value.branding) || !isBranding(value.publishedBranding)) return false;
  return Object.values(value.entries).every((tabs) =>
    isRecord(tabs) && Object.values(tabs).every((entries) => Array.isArray(entries) && entries.every(isEntry)),
  );
}

export function reorderEntries(entries: Entry[], id: string, position: number): Entry[] | null {
  const from = entries.findIndex((entry) => entry.id === id);
  if (from < 0 || !Number.isInteger(position) || position < 1 || position > entries.length) return null;
  const next = [...entries];
  const [item] = next.splice(from, 1);
  next.splice(position - 1, 0, item);
  return next;
}
