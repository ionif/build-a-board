import styled from 'styled-components';
import { mobile } from '../../styles/media';

/** Wrapper for one control (slider or option row) with its label and hint. */
export const ControlBlock = styled.div<{ $spaced?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 6px;
  ${(p) => p.$spaced && 'margin-top: 12px;'}
`;

export const ControlLabelRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 500;

  ${mobile} {
    font-size: 12px;
  }
`;

/** Tip-shape outline inside an option button; faded until the button is hovered or selected. */
export const ShapeIconSvg = styled.svg`
  opacity: 0.5;
  transition: opacity 0.2s, stroke 0.2s;
`;
