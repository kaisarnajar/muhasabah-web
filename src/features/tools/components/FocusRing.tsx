import type { ReactNode } from 'react';

const STAR = 'M-62 -62H62V62H-62Z';

/** A gold ring that closes as the session passes, around an eight-pointed star. */
export default function FocusRing({ progress, children }: { progress: number; children: ReactNode }) {
  return (
    <div className="focus-ring">
      <svg viewBox="0 0 320 320" aria-hidden="true">
        <g transform="translate(160 160)" fill="none" stroke="var(--c-gold-light)" strokeOpacity="0.16" strokeWidth="1.5">
          <path d={STAR} transform="scale(1.45)" />
          <path d={STAR} transform="rotate(45) scale(1.45)" />
        </g>
        <circle cx="160" cy="160" r="148" fill="none" stroke="rgba(255, 255, 255, 0.12)" strokeWidth="10" />
        <circle
          className="ring"
          cx="160" cy="160" r="148" fill="none" stroke="var(--c-gold)" strokeWidth="10" strokeLinecap="round"
          pathLength="100" strokeDasharray="100 100" strokeDashoffset={100 - progress} transform="rotate(-90 160 160)"
          visibility={progress > 0 ? 'visible' : 'hidden'}
        />
      </svg>
      {children}
    </div>
  );
}
