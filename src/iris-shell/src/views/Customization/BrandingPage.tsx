import { useRef, useState, type ChangeEvent } from 'react';
import { BrandLogo } from '../../components/BrandLogo/BrandLogo.js';
import { Button } from '../../components/Button/Button.js';
import { Checkbox } from '../../components/Checkbox/Checkbox.js';
import { FormField } from '../../components/FormField/FormField.js';
import { Icon } from '../../components/Icon/Icon.js';
import { TextInput } from '../../components/TextInput/TextInput.js';
import { showToast } from '../../lib/toastStore.js';
import primitiveTokens from '../../tokens/tokens.primitives.css?raw';
import lightTokens from '../../tokens/tokens.light.css?raw';
import darkTokens from '../../tokens/tokens.dark.css?raw';
import highContrastTokens from '../../tokens/tokens.hc-light.css?raw';
import { ColorPicker } from './ColorPicker.js';
import { DEFAULT_BRANDING, type Branding, type CustomizationData } from './customizationData.js';
import styles from './CustomizationPage.module.css';

type ImageKey = 'productLogo' | 'companyLogo' | 'siteIcon';
type Props = { data: CustomizationData; save: (data: CustomizationData) => boolean };

export function BrandingPage({ data, save }: Props) {
  const [draft, setDraft] = useState(data.branding);
  const [error, setError] = useState('');
  const draftRef = useRef(draft);
  const dataRef = useRef(data);
  dataRef.current = data;
  const update = (patch: Partial<Branding>) => {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setDraft(next);
    const nextData = { ...dataRef.current, branding: next };
    if (save(nextData)) dataRef.current = nextData;
  };
  const publish = () => {
    if (!/^#[0-9a-f]{6}$/i.test(draft.color)) {
      setError('Enter a six-digit hex color value.');
      return;
    }
    for (const link of [draft.productLink, draft.companyLink]) {
      if (!link) continue;
      try {
        const url = new URL(link);
        if (url.protocol !== 'https:' && url.protocol !== 'http:') throw new Error('Unsupported protocol');
      } catch {
        setError('Enter a valid http or https address for each logo link.');
        return;
      }
    }
    const nextData = { ...dataRef.current, branding: draft, publishedBranding: draft };
    if (save(nextData)) {
      dataRef.current = nextData;
      setError('');
      showToast('Branding published in this prototype');
    }
  };
  const upload = async (event: ChangeEvent<HTMLInputElement>, key: ImageKey) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      if (key === 'siteIcon') {
        const bytes = new Uint8Array(await file.arrayBuffer());
        if (bytes.length < 22 || bytes[0] !== 0 || bytes[1] !== 0 || bytes[2] !== 1 || bytes[3] !== 0 || (bytes[4] === 0 && bytes[5] === 0)) throw new Error('Choose a valid ICO image.');
        const width = bytes[6] || 256;
        const height = bytes[7] || 256;
        if (width !== height || width < 16) throw new Error('The site icon must be square and at least 16 × 16 pixels.');
        const url = URL.createObjectURL(file);
        try {
          const image = new Image();
          image.src = url;
          await image.decode();
        } catch {
          throw new Error('Choose a valid ICO image.');
        } finally {
          URL.revokeObjectURL(url);
        }
      } else {
        if (!['image/png', 'image/jpeg'].includes(file.type)) throw new Error('Choose a PNG or JPEG image.');
        const image = await createImageBitmap(file);
        const width = key === 'productLogo' ? 110 : 47;
        const height = key === 'productLogo' ? 22 : 47;
        const valid = image.width === width && image.height === height;
        image.close();
        if (!valid) throw new Error(`The image must be ${width} × ${height} pixels.`);
      }
      const source = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('The image could not be read.'));
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('The image could not be read.'));
        reader.readAsDataURL(file);
      });
      setError('');
      update({ [key]: source });
    } catch (cause) {
      console.error('Unable to use branding image', cause);
      setError(cause instanceof Error ? cause.message : 'The image could not be used.');
    }
  };
  const rows: { key: ImageKey; title: string; hint: string; link?: 'productLink' | 'companyLink' }[] = [
    { key: 'productLogo', title: 'Product logo image', hint: 'Must be 110 pixels wide by 22 pixels high', link: 'productLink' },
    { key: 'companyLogo', title: 'Company logo image', hint: 'Must be 47 pixels wide by 47 pixels high', link: 'companyLink' },
    { key: 'siteIcon', title: 'Web interface site icon', hint: 'ICO image, square in size' },
  ];
  return (
    <>
      <header><h1 className={styles.heading}>Branding and appearance</h1><p className={styles.subtitle}>Manage logos, interface preferences, and the color scheme.</p></header>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <section className={styles.card}>
        <h2>Logos and links</h2>
        {rows.map((row) => <div key={row.key} className={styles.brandRow}>
          <div><strong>{row.title}</strong><p className={styles.caption}>{row.hint}</p></div>
          <div className={styles.uploadGroup}>
            <div className={styles.logoPreview}>{draft[row.key] ? <img src={draft[row.key]} alt="" /> : <BrandLogo />}</div>
            <label className={styles.uploadLabel}><Icon name="CloudArrowUp" size="24px" />
              <span className={styles.srOnly}>Upload {row.title}</span>
              <input aria-label={`Upload ${row.title}`} type="file" accept={row.key === 'siteIcon' ? '.ico,image/x-icon' : 'image/png,image/jpeg'} onChange={(event) => void upload(event, row.key)} />
            </label>
          </div>
          {row.link ? <FormField label={`Hyperlink on the ${row.key === 'productLogo' ? 'product' : 'company'} logo image`}>
            <TextInput value={draft[row.link]} placeholder="Default address" onChange={(event) => update({ [row.link!]: event.target.value })} />
          </FormField> : <p className={styles.subtitle}>ICO image · square · at least 16 × 16 pixels</p>}
        </div>)}
      </section>
      <section className={styles.card}>
        <h2>Interface preferences</h2>
        <div className={styles.formStack}>
          <FormField label="Logged-on user name format"><TextInput value={draft.userFormat} onChange={(event) => update({ userFormat: event.target.value })} /></FormField>
          <Checkbox label="Hide path to object (breadcrumb navigation), to prevent viewing object location" checked={draft.hidePath} onChange={(checked) => update({ hidePath: checked })} />
        </div>
      </section>
      <section className={styles.card}>
        <h2>Color scheme</h2>
        <div className={styles.colorRow}>
          <div><strong>Application colors</strong><p className={styles.caption}>Default palette shown</p></div>
          <ColorPicker value={draft.color} onChange={(color) => update({ color: color.toUpperCase() })} onError={setError} />
        </div>
      </section>
      <section className={styles.card}>
        <h2>Theme scheme</h2><p className={styles.caption}>Choose the interface theme. Light is selected by default.</p>
        <div className={styles.themes}>
          {(['Light', 'Dark', 'High Contrast'] as const).map((theme) => <label key={theme} className={styles.themeCard}>
            <input type="radio" name="branding-theme" checked={draft.theme === theme} onChange={() => update({ theme })} />
            <strong>{theme}</strong>
            <ThemePreview theme={theme} color={draft.color} />
            <span className={styles.caption}>{theme === 'Light' ? 'Default · High readability' : theme === 'Dark' ? 'Reduced eye strain in low light' : 'Maximum contrast · Accessibility'}</span>
          </label>)}
        </div>
      </section>
      <div className={styles.actions}>
        <Button variant="secondary" onClick={() => update(DEFAULT_BRANDING)}>Reset to default</Button>
        <Button onClick={publish}>Publish</Button>
      </div>
    </>
  );
}

function ThemePreview({ theme, color }: { theme: Branding['theme']; color: string }) {
  const validColor = /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULT_BRANDING.color;
  const themeClass = theme === 'Light' ? 'theme-light' : theme === 'Dark' ? 'theme-dark' : 'theme-hc-light';
  const tokens = theme === 'Light' ? lightTokens : theme === 'Dark' ? darkTokens : highContrastTokens;
  const source = `<!doctype html><html><head><style>${primitiveTokens}${tokens}
    body { margin: 0; padding: var(--oi-spacing-s); background: var(--oi-background-color-secondary); }
    .nav { display: flex; align-items: center; gap: var(--oi-spacing-xs); height: var(--oi-spacing-m); }
    .brand { background: ${validColor}; width: var(--oi-spacing-s); height: var(--oi-spacing-s); }
    .label { background: var(--oi-content-color-tertiary); width: var(--oi-size-l); height: var(--oi-spacing-xs); }
    .content { background: var(--oi-background-color-primary); height: var(--oi-spacing-l); margin: var(--oi-spacing-xs) 0; }
    .swatches { display: flex; gap: var(--oi-spacing-xs); }
    .swatches span { width: var(--oi-size-xs); height: var(--oi-spacing-s); border: var(--oi-border-width-default) solid var(--oi-border-color-muted); }
    .swatches span:first-child { background: var(--oi-background-color-primary); }
    .swatches span:nth-child(2) { background: var(--oi-background-color-secondary); }
    .swatches span:nth-child(3) { background: ${validColor}; }
    .swatches span:nth-child(4) { background: var(--oi-border-color-default); }
  </style></head><body class="${themeClass}"><div class="nav"><span class="brand"></span><span class="label"></span></div><div class="content"></div><div class="swatches"><span></span><span></span><span></span><span></span></div></body></html>`;
  return <iframe className={styles.themePreview} title={`${theme} theme preview`} tabIndex={-1} sandbox="" srcDoc={source} />;
}
