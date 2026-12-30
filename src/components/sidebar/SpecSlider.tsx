import { memo, useState } from 'react';
import styled from 'styled-components';
import type { Hint as HintText } from '../../utils/specHints';
import { formatSpec, isWithinRange, parseSpecInput } from '../../utils/specs';
import type { NumericSpecKey, SpecField } from '../../utils/specs';
import { Hint } from './Hint';
import { ControlBlock, ControlLabelRow } from './layout';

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
  /** Adds space above, to separate it from the control before. */
  spaced?: boolean;
}

/** A labelled range slider with an editable number box, both in the field's display unit. */
export const SpecSlider = memo(function SpecSlider({ field, value, onChange, hint, note, spaced }: SpecSliderProps) {
  return (
    <ControlBlock $spaced={spaced}>
      <ControlLabelRow>
        <span>{field.label}</span>
        <ValueRow>
          <NumberField field={field} value={value} onChange={onChange} />
          <Unit>{field.unit}</Unit>
        </ValueRow>
      </ControlLabelRow>
      <Range
        type="range"
        min={field.min}
        max={field.max}
        step={field.step}
        value={value}
        onChange={(e) => onChange(field.key, parseFloat(e.target.value))}
      />
      {hint && <Hint hint={hint} />}
      {note && <Note>{note}</Note>}
    </ControlBlock>
  );
});

const toDisplay = (field: SpecField, meters: number) => Number(formatSpec(field, meters));

/**
 * Number box that shows the spec's value, except while the user is typing in it.
 * The board follows along whenever the typed value is within the field's range.
 * Leaving the box after an edit clamps the value to that range (or resets it to the
 * minimum if it isn't a number); just clicking in and out changes nothing.
 */
function NumberField({ field, value, onChange }: Pick<SpecSliderProps, 'field' | 'value' | 'onChange'>) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <NumberInput
      id={`input-${field.key}`}
      type="number"
      aria-label={field.label}
      min={toDisplay(field, field.min)}
      max={toDisplay(field, field.max)}
      step={field.inputStep}
      value={draft ?? formatSpec(field, value)}
      onChange={(e) => {
        setDraft(e.target.value);
        if (isWithinRange(field, e.target.value)) onChange(field.key, parseSpecInput(field, e.target.value));
      }}
      onBlur={(e) => {
        if (draft === null) return;
        onChange(field.key, parseSpecInput(field, e.target.value));
        setDraft(null);
      }}
    />
  );
}

const ValueRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
`;

const NumberInput = styled.input`
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: #ffffff;
  font-family: var(--font-mono);
  font-size: 13px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 6px;
  width: 54px;
  text-align: right;
  outline: none;
  transition: all 0.2s ease;
  -moz-appearance: textfield; /* hide Firefox's spinner arrows */

  &:focus {
    border-color: var(--accent-color);
    box-shadow: 0 0 0 2px var(--accent-bg);
    background-color: var(--bg-secondary);
  }

  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

const Unit = styled.span`
  font-size: 11px;
  font-weight: 700;
  color: var(--text-muted);
`;

const Range = styled.input`
  -webkit-appearance: none;
  width: 100%;
  height: 6px;
  border-radius: 3px;
  background: var(--bg-tertiary);
  outline: none;
  margin: 10px 0;
  cursor: pointer;

  &::-webkit-slider-thumb {
    -webkit-appearance: none;
    appearance: none;
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--accent-color);
    cursor: pointer;
    transition: transform 0.1s ease;
    box-shadow: 0 0 10px rgba(36, 74, 115, 0.5);
  }

  &::-webkit-slider-thumb:hover {
    transform: scale(1.2);
  }
`;

const Note = styled.span`
  display: block;
  margin-top: 4px;
  font-size: 10px;
  color: var(--text-muted);
`;
