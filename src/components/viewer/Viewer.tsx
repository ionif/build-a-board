import { memo } from 'react';
import type { BoardOrientation, SnowboardSpecs, ViewSide } from '../../types';
import type { ParsedGraphic } from '../../utils/psdParser';
import { SnowboardScene } from './SnowboardScene';
import { OrientationButtons, ViewSideTabs } from './ViewControls';
import './Viewer.css';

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
    <section className="viewer-section">
      <SnowboardScene {...sceneProps} />
      <div className="viewer-ui-overlay-container">
        <OrientationButtons value={sceneProps.orientation} onChange={onOrientationChange} />
        <ViewSideTabs value={sceneProps.viewSide} onChange={onViewSideChange} />
      </div>
    </section>
  );
});
