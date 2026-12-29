import { memo, useState } from 'react';
import { classNames } from '../../utils/classNames';
import type { Hint as HintText } from '../../utils/specHints';
import { formatSpec, parseSpecInput } from '../../utils/specs';
import type { NumericSpecKey, SpecField } from '../../utils/specs';
import { Hint } from './Hint';

interface SpecSliderProps {
  field: SpecField;
  /** Current value in meters. */
  value: number;
  /** Called with the field's key, so one stable handler can serve every slider. */
  onChange: (key: NumericSpecKey, meters: number) => void;
  /** Explainer shown under the slider. */
  hint?: HintText;
  /** Small print under the slider. */
  note?: string;
  className?: string;
}

/** A labelled range slider with an editable number box, both in the field's display unit. */
export const SpecSlider = memo(function SpecSlider({ field, value, onChange, hint, note, className }: SpecSliderProps) {
  return (
    <div className={classNames('slider-container', className)}>
      <div className="slider-label-row">
        <span className="slider-label">{field.label}</span>
        <div className="slider-value-row">
          <NumberField field={field} value={value} onChange={onChange} />
          <span className="slider-unit">{field.unit}</span>
        </div>
      </div>
      <input
        type="range"
        className="slider-input"
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        onChange={(e) => onChange(field.key, parseFloat(e.target.value))}
      />
      {hint && <Hint hint={hint} />}
      {note && <span className="input-helper-text">{note}</span>}
    </div>
  );
});

const toDisplay = (field: SpecField, meters: number) => Number(formatSpec(field, meters));

/**
 * Number box that shows the spec's value, except while the user is typing in it.
 * Every parseable keystroke updates the board live; leaving the box clamps the
 * value to the field's range (or resets it to the minimum if it isn't a number).
 */
function NumberField({ field, value, onChange }: Pick<SpecSliderProps, 'field' | 'value' | 'onChange'>) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      id={`input-${field.key}`}
      type="number"
      className="slider-value-input"
      min={toDisplay(field, field.min)}
      max={toDisplay(field, field.max)}
      step={field.inputStep}
      value={draft ?? formatSpec(field, value)}
      onChange={(e) => {
        setDraft(e.target.value);
        const typed = parseFloat(e.target.value);
        if (!isNaN(typed)) onChange(field.key, typed / field.scale);
      }}
      onBlur={(e) => {
        onChange(field.key, parseSpecInput(field, e.target.value));
        setDraft(null);
      }}
    />
  );
}
