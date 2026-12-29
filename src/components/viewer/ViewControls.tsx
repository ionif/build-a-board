import { memo } from 'react';
import type { ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { mobile } from '../../styles/media';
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
    <OrientationBar>
      {ORIENTATIONS.map((option) => (
        <IconButton
          key={option.value}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          title={option.title}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {option.icon}
          </svg>
        </IconButton>
      ))}
    </OrientationBar>
  );
});

export const ViewSideTabs = memo(function ViewSideTabs({ value, onChange }: ControlProps<ViewSide>) {
  return (
    <ViewSideBar>
      {VIEW_SIDES.map((option) => (
        <TextButton key={option.value} aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
          {option.label}
        </TextButton>
      ))}
    </ViewSideBar>
  );
});

const glassBar = css`
  display: flex;
  gap: 8px;
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-radius: 30px;
  border: 1px solid var(--border-color);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.35);
`;

const OrientationBar = styled.div`
  ${glassBar}
  padding: 6px 10px;

  ${mobile} {
    padding: 4px 8px;
  }
`;

const ViewSideBar = styled.div`
  ${glassBar}
  padding: 6px 12px;

  ${mobile} {
    padding: 4px 10px;
  }
`;

const barButton = css`
  background: transparent;
  border: none;
  color: var(--text-muted);
  padding: 6px 12px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.2s ease;

  &[aria-pressed='true'],
  &:hover {
    background-color: var(--accent-color);
    color: var(--text-main);
    box-shadow: 0 2px 10px rgba(36, 74, 115, 0.4);
  }
`;

const IconButton = styled.button`
  ${barButton}
  display: flex;
  align-items: center;
  justify-content: center;

  ${mobile} {
    padding: 4px 8px;
  }
`;

const TextButton = styled.button`
  ${barButton}
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;

  ${mobile} {
    font-size: 11px;
    padding: 4px 10px;
  }
`;
