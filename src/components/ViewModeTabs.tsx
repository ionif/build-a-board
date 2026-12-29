import type { AppState } from '../types/appTypes';

interface ViewModeTabsProps {
  viewSide: AppState['viewSide'];
  onChangeViewSide: (side: AppState['viewSide']) => void;
}

export function ViewModeTabs({ viewSide, onChangeViewSide }: ViewModeTabsProps) {
  return (
    <div className="viewer-controls-overlay">
      <button
        className={`viewer-overlay-btn ${viewSide === 'combined' ? 'active' : ''}`}
        onClick={() => onChangeViewSide('combined')}
      >
        Combined View
      </button>
      <button
        className={`viewer-overlay-btn ${viewSide === 'top' ? 'active' : ''}`}
        onClick={() => onChangeViewSide('top')}
      >
        Top Sheet
      </button>
      <button
        className={`viewer-overlay-btn ${viewSide === 'bottom' ? 'active' : ''}`}
        onClick={() => onChangeViewSide('bottom')}
      >
        Base Graphic
      </button>
    </div>
  );
}
