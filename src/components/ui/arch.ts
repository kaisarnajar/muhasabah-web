/** The size every window is drawn at. */
export const WINDOW_WIDTH = 100;
export const WINDOW_HEIGHT = 276;

/** A pointed arch, as in the windows of a mosque. */
export const arch = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h}V${y + w * 0.62}C${x} ${y + w * 0.3} ${x + w * 0.3} ${y + w * 0.18} ${x + w / 2} ${y}` +
  `C${x + w * 0.7} ${y + w * 0.18} ${x + w} ${y + w * 0.3} ${x + w} ${y + w * 0.62}V${y + h}Z`;

/** The crossed slats of a shutter over a whole window. */
export const LATTICE = Array.from({ length: 26 }, (_, i) => {
  const x = (i - 13) * 14;
  return `M${x} 0l${WINDOW_HEIGHT * 0.6} ${WINDOW_HEIGHT}M${WINDOW_WIDTH - x} 0l${-WINDOW_HEIGHT * 0.6} ${WINDOW_HEIGHT}`;
}).join('');
