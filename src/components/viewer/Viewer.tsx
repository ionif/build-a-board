import { memo } from 'react';
import styled from 'styled-components';
import { mobile } from '../../styles/media';
import type { BoardOrientation, SnowboardSpecs, ViewSide } from '../../types';
import type { ParsedGraphic } from '../../utils/psdParser';
import { SnowboardScene } from './SnowboardScene';
import { OrientationButtons, ViewSideTabs } from './ViewControls';

interface ViewerProps {
  specs: SnowboardSpecs;
  topGraphic: ParsedGraphic | null;
  bottomGraphic: ParsedGraphic | null;
  viewSide: ViewSide;
  orientation: BoardOrientation;
  onViewSideChange: (viewSide: ViewSide) => void;
  onOrientationChange: (orientation: BoardOrientation) => void;
}

/** The 3D viewport plus the floating camera and view-side controls. */
export const Viewer = memo(function Viewer({ onViewSideChange, onOrientationChange, ...sceneProps }: ViewerProps) {
  return (
    <ViewerSection>
      <SnowboardScene {...sceneProps} />
      <ControlsDock>
        <OrientationButtons value={sceneProps.orientation} onChange={onOrientationChange} />
        <ViewSideTabs value={sceneProps.viewSide} onChange={onViewSideChange} />
      </ControlsDock>
    </ViewerSection>
  );
});

const ViewerSection = styled.section`
  flex: 1;
  height: 100%;
  position: relative;
  background-color: #16171d;

  ${mobile} {
    width: 100%;
    height: 42vh;
    flex: none;
    border-bottom: 1px solid var(--border-color);
  }
`;

/** Floating controls along the bottom of the viewer. */
const ControlsDock = styled.div`
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  z-index: 100;
  width: max-content;
  max-width: 90%;

  ${mobile} {
    bottom: 12px;
    gap: 8px;
  }
`;
