import { memo } from 'react';
import styled from 'styled-components';
import { mobile } from '../../styles/media';
import type { Hint as HintText } from '../../utils/specHints';

/** Small explainer box shown under a control. */
export const Hint = memo(function Hint({ hint }: { hint: HintText }) {
  return (
    <HintBox role="note">
      <HintLabel>{hint.label}</HintLabel>
      <HintDescription>{hint.description}</HintDescription>
    </HintBox>
  );
});

const HintBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 6px;
  padding: 8px 10px;
  border-radius: 6px;
  background-color: var(--accent-bg);
  border: 1px solid rgba(36, 74, 115, 0.35);
`;

const HintLabel = styled.span`
  font-size: 11px;
  font-weight: 700;
  color: #7bb3ec;
  text-transform: uppercase;
  letter-spacing: 0.5px;

  ${mobile} {
    font-size: 10px;
  }
`;

const HintDescription = styled.span`
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.4;

  ${mobile} {
    font-size: 10px;
  }
`;
