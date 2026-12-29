import type { AppState } from '../types/appTypes';

interface CameraHelpersProps {
  boardOrientation: AppState['boardOrientation'];
  onChangeOrientation: (orientation: AppState['boardOrientation']) => void;
}

export function CameraHelpers({ boardOrientation, onChangeOrientation }: CameraHelpersProps) {
  return (
    <div className="viewer-orientation-overlay">
      <button
        className={`viewer-icon-btn ${boardOrientation === 'orthogonal' ? 'active' : ''}`}
        onClick={() => onChangeOrientation('orthogonal')}
        title="3D Angle View"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5,8 19,4 19,15 5,20" />
        </svg>
      </button>
      <button
        className={`viewer-icon-btn ${boardOrientation === 'horizontal' ? 'active' : ''}`}
        onClick={() => onChangeOrientation('horizontal')}
        title="Horizontal Flat View"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="9" width="20" height="6" rx="2.5" />
        </svg>
      </button>
      <button
        className={`viewer-icon-btn ${boardOrientation === 'vertical' ? 'active' : ''}`}
        onClick={() => onChangeOrientation('vertical')}
        title="Vertical Flat View"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="2" width="6" height="20" rx="2.5" />
        </svg>
      </button>
      <button
        className={`viewer-icon-btn ${boardOrientation === 'side' ? 'active' : ''}`}
        onClick={() => onChangeOrientation('side')}
        title="Side Camber View"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h20M2 12c4-3 8-3 10 0s6 3 10 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
}
