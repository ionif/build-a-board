import { useState } from 'react';
import type { ReactNode } from 'react';
import { formatSpec, parseSpecInput } from '../../utils/specs';
import type { SpecField } from '../../utils/specs';
import { classNames } from '../../utils/classNames';

interface SpecSliderProps {
  field: SpecField;
  /** Current value in meters. */
  value: number;
  onChange: (meters: number) => void;
  /** Extra class for the outer container. */
  className?: string;
  /** Extra content under the slider, such as a hint. */
  children?: ReactNode;
}

/** A labelled range slider with an editable number box, both in the field's display unit. */
export function SpecSlider({ field, value, onChange, className, children }: SpecSliderProps) {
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
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
      {children}
    </div>
  );
}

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
        if (!isNaN(typed)) onChange(typed / field.scale);
      }}
      onBlur={(e) => {
        onChange(parseSpecInput(field, e.target.value));
        setDraft(null);
      }}
    />
  );
}
