import { memo } from 'react';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { mobile } from '../../styles/media';
import type { Hint as HintText } from '../../utils/specHints';
import { Hint } from './Hint';
import { ControlBlock, ControlLabelRow, ShapeIconSvg } from './layout';

export interface Option<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface OptionButtonsProps<K extends string, T extends string> {
  /** Passed back to `onChange`, so one stable handler can serve every row. */
  name: K;
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (name: K, value: T) => void;
  /** 'shape' stacks the label over a small outline; 'profile' does the same with a tighter layout. */
  variant?: 'text' | 'shape' | 'profile';
  /** Explainer shown under the buttons. */
  hint?: HintText;
  /** Adds space above, to separate it from the control before. */
  spaced?: boolean;
}

/** A labelled row of mutually exclusive buttons. */
function OptionButtonsRow<K extends string, T extends string>({
  name,
  label,
  options,
  value,
  onChange,
  variant = 'text',
  hint,
  spaced,
}: OptionButtonsProps<K, T>) {
  const Button = variant === 'profile' ? ProfileButton : ToggleButton;

  return (
    <ControlBlock $spaced={spaced}>
      <OptionLabel as="span">{label}</OptionLabel>
      <ButtonGrid role="group" aria-label={label} $columns={options.length}>
        {options.map((option) => (
          <Button key={option.value} aria-pressed={value === option.value} onClick={() => onChange(name, option.value)}>
            {variant === 'shape' ? (
              <StackedContent>
                <span>{option.label}</span>
                {option.icon}
              </StackedContent>
            ) : variant === 'profile' ? (
              <>
                <span>{option.label}</span>
                {option.icon}
              </>
            ) : (
              option.label
            )}
          </Button>
        ))}
      </ButtonGrid>
      {hint && <Hint hint={hint} />}
    </ControlBlock>
  );
}

// memo() drops the generic parameters, so restore them with a cast.
export const OptionButtons = memo(OptionButtonsRow) as typeof OptionButtonsRow;

const OptionLabel = styled(ControlLabelRow)`
  margin-bottom: 6px;
`;

/** Three columns, or four (two on phones) for the tail shapes. */
const ButtonGrid = styled.div<{ $columns: number }>`
  display: grid;
  grid-template-columns: repeat(${(p) => (p.$columns === 4 ? 4 : 3)}, 1fr);
  gap: 8px;

  ${mobile} {
    ${(p) => p.$columns === 4 && 'grid-template-columns: repeat(2, 1fr);'}
  }
`;

const ToggleButton = styled.button`
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  padding: 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--text-muted);
    color: var(--text-main);
  }

  &[aria-pressed='true'] {
    background-color: var(--accent-bg);
    border-color: var(--accent-color);
    color: var(--text-main);
  }

  &:hover ${ShapeIconSvg} {
    opacity: 0.8;
  }

  &[aria-pressed='true'] ${ShapeIconSvg} {
    opacity: 1;
    stroke: var(--text-main);
  }

  ${mobile} {
    padding: 8px;
    font-size: 11px;
    border-radius: 6px;
  }
`;

/** Label above a profile sketch. Its padding also applies on phones. */
const ProfileButton = styled(ToggleButton)`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 4px;
`;

const StackedContent = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
`;
