import type { CSSProperties } from 'react';

/** Cuts text off after a number of lines. */
export const clampLines = (lines: number): CSSProperties => ({
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  display: '-webkit-box',
  WebkitLineClamp: lines,
  WebkitBoxOrient: 'vertical',
});
