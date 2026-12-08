import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { Icon } from '../../components/Icon/Icon.js';
import { TextInput } from '../../components/TextInput/TextInput.js';
import { hexToHsv, hsvToHex, isHexColor, type Hsv } from './colorMath.js';
import styles from './ColorPicker.module.css';

interface EyeDropperApi {
  open: () => Promise<{ sRGBHex: string }>;
}

type Props = {
  /** The color as typed; it may not be a valid hex value yet. */
  value: string;
  onChange: (value: string) => void;
  onError: (message: string) => void;
};

// The selection marker stays this many px inside the area, as in Figma.
const INSET = 4;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Figma "Palette and picker": saturation/brightness area, palette swatches, hex field and eyedropper. */
export function ColorPicker({ value, onChange, onError }: Props) {
  const hexId = useId();
  const area = useRef<HTMLDivElement | null>(null);
  const valid = isHexColor(value);
  // The area has no hue control, so the hue is kept while the color is grey or black.
  const lastHue = useRef(valid ? hexToHsv(value).h : 0);
  const [dragging, setDragging] = useState(false);
  const hsv: Hsv = valid ? hexToHsv(value) : { h: lastHue.current, s: 0, v: 0 };
  if (valid && hsv.s > 0 && hsv.v > 0) lastHue.current = hsv.h;
  const hue = lastHue.current;
  const EyeDropper = (window as unknown as { EyeDropper?: new () => EyeDropperApi }).EyeDropper;

  const set = (s: number, v: number) => onChange(hsvToHex({ h: hue, s: clamp(s), v: clamp(v) }));
  const fromPointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    set((event.clientX - rect.left - INSET) / (rect.width - 2 * INSET), 1 - (event.clientY - rect.top - INSET) / (rect.height - 2 * INSET));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.01;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    set(hsv.s + move[0], hsv.v + move[1]);
  };
  const pick = async () => {
    if (!EyeDropper) return;
    try {
      const { sRGBHex } = await new EyeDropper().open();
      onChange(sRGBHex.toUpperCase());
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'AbortError') return;
      console.error('Unable to pick a color from the screen', cause);
      onError('A color could not be picked from the screen.');
    }
  };

  return (
    <div className={styles.root}>
      <div className={styles.picker}>
        <div
          ref={area}
          className={styles.area}
          style={{ backgroundColor: `hsl(${hue} 100% 50%)` }}
          role="slider"
          tabIndex={0}
          aria-label="Saturation and brightness"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(hsv.s * 100)}
          aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
          data-dragging={dragging || undefined}
          onKeyDown={onKeyDown}
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); setDragging(true); fromPointer(event); }}
          onPointerMove={(event) => { if (dragging) fromPointer(event); }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          <span className={styles.selection} style={{ left: `calc(${INSET}px + ${hsv.s} * (100% - ${2 * INSET}px))`, top: `calc(${INSET}px + ${1 - hsv.v} * (100% - ${2 * INSET}px))` }} />
        </div>
        <div className={styles.swatches}>
          <span className={styles.swatch} style={{ background: 'var(--oi-color-blue-50)' }} />
          <span className={styles.swatch} style={{ background: 'var(--oi-color-blue-300)' }} />
          <span className={`${styles.swatch} ${styles.swatchCurrent}`} style={{ background: valid ? value : undefined }} />
          <span className={styles.swatch} style={{ background: 'var(--oi-color-blue-800)' }} />
        </div>
      </div>
      <div className={styles.value}>
        <label htmlFor={hexId} className={styles.label}>Current color</label>
        <div className={styles.hexControl}>
          <span className={styles.currentSwatch} style={{ background: valid ? value : undefined }} />
          <TextInput id={hexId} className={styles.hex} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={!valid || undefined} />
          <button type="button" className={styles.eyedropper} aria-label="Pick color from screen" disabled={!EyeDropper} title={EyeDropper ? undefined : 'Picking a color from the screen is not supported in this browser'} onClick={() => void pick()}>
            <Icon name="Eyedropper" size="20px" />
          </button>
        </div>
        <span className={styles.caption}>Hex color value</span>
      </div>
    </div>
  );
}
