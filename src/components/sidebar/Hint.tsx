import { memo } from 'react';
import type { Hint as HintText } from '../../utils/specHints';

/** Small explainer box shown under a control. */
export const Hint = memo(function Hint({ hint }: { hint: HintText }) {
  return (
    <div className="sidecut-feel">
      <span className="sidecut-feel-label">{hint.label}</span>
      <span className="sidecut-feel-desc">{hint.description}</span>
    </div>
  );
});
