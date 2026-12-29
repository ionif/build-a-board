import { useState } from 'react';
import type { ReactNode } from 'react';
import { classNames } from '../../utils/classNames';
import { ChevronIcon } from './icons';

/** A sidebar group whose body can be folded away. Starts open. */
export function CollapsibleSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true);

  return (
    <div className="control-group">
      <button type="button" className="group-title-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <h2 className="group-title">{title}</h2>
        <ChevronIcon open={open} />
      </button>
      <div className={classNames('control-group-body', !open && 'collapsed')}>
        <div className="control-group-body-inner">{children}</div>
      </div>
    </div>
  );
}
