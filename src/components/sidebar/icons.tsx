import { memo } from 'react';
import type { ReactNode } from 'react';
import { classNames } from '../../utils/classNames';
import type { NoseShape, ProfileType, TailShape } from '../../types';

/** Outline of each tip shape, drawn in a 36 x 12 box. */
const TIP_PATHS: Record<TailShape, string> = {
  rounded: 'M 4,10 C 4,10 10,2 18,2 C 26,2 32,10 32,10',
  blunt: 'M 4,10 C 6,10 8,3 12,3 L 24,3 C 28,3 30,10 32,10',
  pintail: 'M 4,10 Q 18,1 32,10',
  swallowtail: 'M 4,10 C 4,10 5,3 8,3 C 12,3 15,8 18,8 C 21,8 24,3 28,3 C 31,3 32,10 32,10',
};

export function TipShapeIcon({ shape }: { shape: NoseShape | TailShape }) {
  return (
    <svg width="36" height="12" viewBox="0 0 36 12" fill="none" className="shape-icon">
      <path d={TIP_PATHS[shape]} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Side view of each profile above a dashed ground line, in a 40 x 14 box. */
const PROFILE_LINES: Record<ProfileType, ReactNode> = {
  camber: <path d="M 4,11 C 12,3 28,3 36,11" />,
  rocker: <path d="M 4,3 C 12,11 28,11 36,3" />,
  flat: <line x1="4" y1="10" x2="36" y2="10" />,
};

export function ProfileIcon({ profile }: { profile: ProfileType }) {
  return (
    <svg width="40" height="14" viewBox="0 0 40 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      {PROFILE_LINES[profile]}
      <line x1="2" y1="12" x2="38" y2="12" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2,2" />
    </svg>
  );
}

export const ChevronIcon = memo(function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={classNames('group-chevron', open && 'open')}
      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
});

export const MailIcon = memo(function MailIcon() {
  return (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
    </svg>
  );
});
