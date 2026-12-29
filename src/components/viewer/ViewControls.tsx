import { memo } from 'react';
import type { ReactNode } from 'react';
import type { BoardOrientation, ViewSide } from '../../types';

const ORIENTATIONS: { value: BoardOrientation; title: string; icon: ReactNode }[] = [
  { value: 'orthogonal', title: '3D Angle View', icon: <polygon points="5,8 19,4 19,15 5,20" /> },
  { value: 'horizontal', title: 'Horizontal Flat View', icon: <rect x="2" y="9" width="20" height="6" rx="2.5" /> },
  { value: 'vertical', title: 'Vertical Flat View', icon: <rect x="9" y="2" width="6" height="20" rx="2.5" /> },
  { value: 'side', title: 'Side Camber View', icon: <path d="M2 12h20M2 12c4-3 8-3 10 0s6 3 10 0" /> },
];

const VIEW_SIDES: { value: ViewSide; label: string }[] = [
  { value: 'combined', label: 'Combined View' },
  { value: 'top', label: 'Top Sheet' },
  { value: 'bottom', label: 'Base Graphic' },
];

interface ControlProps<T> {
  value: T;
  onChange: (value: T) => void;
}

export const OrientationButtons = memo(function OrientationButtons({ value, onChange }: ControlProps<BoardOrientation>) {
  return (
    <div className="viewer-orientation-overlay">
      {ORIENTATIONS.map((option) => (
        <button
          key={option.value}
          className={`viewer-icon-btn ${value === option.value ? 'active' : ''}`}
          onClick={() => onChange(option.value)}
          title={option.title}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {option.icon}
          </svg>
        </button>
      ))}
    </div>
  );
});

export const ViewSideTabs = memo(function ViewSideTabs({ value, onChange }: ControlProps<ViewSide>) {
  return (
    <div className="viewer-controls-overlay">
      {VIEW_SIDES.map((option) => (
        <button
          key={option.value}
          className={`viewer-overlay-btn ${value === option.value ? 'active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
});
