import type { ReactNode } from 'react';
import { classNames } from '../../utils/classNames';

export interface Option<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface OptionButtonsProps<T extends string> {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  /** 'shape' stacks the label over a small outline; 'profile' does the same with a tighter layout. */
  variant?: 'text' | 'shape' | 'profile';
  /** Extra class for the outer container. */
  className?: string;
  /** Extra content under the buttons, such as a hint. */
  children?: ReactNode;
}

/** A labelled row of mutually exclusive buttons. */
export function OptionButtons<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'text',
  className,
  children,
}: OptionButtonsProps<T>) {
  return (
    <div className={classNames('slider-container', className)}>
      <span className="slider-label-row option-label">{label}</span>
      <div className={classNames('btn-toggle-group', options.length === 4 && 'four-cols')}>
        {options.map((option) => (
          <button
            key={option.value}
            className={classNames('toggle-btn', variant === 'profile' && 'profile-btn', value === option.value && 'active')}
            onClick={() => onChange(option.value)}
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
      {children}
    </div>
  );
}
