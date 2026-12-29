import { memo } from 'react';
import type { ReactNode } from 'react';
import { classNames } from '../../utils/classNames';
import type { Hint as HintText } from '../../utils/specHints';
import { Hint } from './Hint';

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
  className?: string;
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
  className,
}: OptionButtonsProps<K, T>) {
  return (
    <div className={classNames('slider-container', className)}>
      <span className="slider-label-row option-label">{label}</span>
      <div className={classNames('btn-toggle-group', options.length === 4 && 'four-cols')}>
        {options.map((option) => (
          <button
            key={option.value}
            className={classNames('toggle-btn', variant === 'profile' && 'profile-btn', value === option.value && 'active')}
            onClick={() => onChange(name, option.value)}
          >
            {variant === 'shape' ? (
              <div className="shape-btn-content">
                <span>{option.label}</span>
                {option.icon}
              </div>
            ) : variant === 'profile' ? (
              <>
                <span>{option.label}</span>
                {option.icon}
              </>
            ) : (
              option.label
            )}
          </button>
        ))}
      </div>
      {hint && <Hint hint={hint} />}
    </div>
  );
}

// memo() drops the generic parameters, so restore them with a cast.
export const OptionButtons = memo(OptionButtonsRow) as typeof OptionButtonsRow;
