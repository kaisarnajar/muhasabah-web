import { memo } from 'react';

interface Leaf { x: number; y: number; rx: number; ry: number; turn: number; shade: number }

/** A small seeded generator, so the server and the browser draw the same tree. */
function randomFrom(seed: number) {
  let state = seed;
  return (min: number, max: number) => {
    state = (state * 16807) % 2147483647;
    return min + (state / 2147483647) * (max - min);
  };
}

const rand = randomFrom(71);
const branches: Array<{ d: string; width: number }> = [];
const leaves: Leaf[] = [];

function addLeaf(x: number, y: number) {
  leaves.push({ x: Math.round(x), y: Math.round(y), rx: Math.round(rand(9, 15)), ry: Math.round(rand(5, 8)), turn: Math.round(rand(0, 179)), shade: Math.floor(rand(0, 3)) });
}

function grow(x: number, y: number, angle: number, length: number, width: number, depth: number) {
  const [endX, endY] = [x + length * Math.cos(angle), y + length * Math.sin(angle)];
  const [bendX, bendY] = [(x + endX) / 2 + rand(-0.12, 0.12) * length, (y + endY) / 2];
  branches.push({ d: `M${x.toFixed(0)} ${y.toFixed(0)}Q${bendX.toFixed(0)} ${bendY.toFixed(0)} ${endX.toFixed(0)} ${endY.toFixed(0)}`, width: Math.round(width * 10) / 10 });
  if (depth < 3) {
    addLeaf(endX, endY);
    for (let i = 0; i < 2; i++) addLeaf(endX + rand(-24, 24), endY + rand(-22, 22));
    if (depth > 0) addLeaf(bendX + rand(-16, 16), bendY + rand(-14, 14));
  }
  if (depth === 0) return;
  for (const side of depth % 2 ? [-1, 1] : [-1, 0.12, 1]) {
    grow(endX, endY, angle + side * rand(0.34, 0.56), length * rand(0.7, 0.82), width * 0.64, depth - 1);
  }
}
grow(330, 560, -Math.PI / 2, 132, 25, 5);
const order = leaves.filter(leaf => leaf.y < 460).map(leaf => ({ leaf, key: -leaf.y + rand(-45, 45) })).sort((a, b) => a.key - b.key).map(({ leaf }) => leaf);

/** A tree with as many leaves as the progress, from 0 to 100. Without a label it is only decoration. */
function GoalTree({ progress, label }: { progress: number; label?: string }) {
  const grown = Math.round((order.length * progress) / 100);
  return (
    <svg className="tree" viewBox="40 40 580 560" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <circle cx="330" cy="290" r="250" fill="var(--tree-moon)" />
      <g fill="none" stroke="var(--tree-bark)" strokeLinecap="round">
        {branches.map(({ d, width }) => <path key={d} d={d} strokeWidth={width} />)}
      </g>
      {order.map(({ x, y, rx, ry, turn, shade }, i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} transform={`rotate(${turn} ${x} ${y})`} className="leaf" fill={i < grown ? `var(--leaf-${shade})` : 'var(--leaf-bud)'} />
      ))}
      {order.slice(0, grown).filter((_, i) => i % 11 === 0).map(({ x, y }) => (
        <g key={`${x}-${y}`}><circle cx={x} cy={y} r="8" fill="var(--blossom)" /><circle cx={x} cy={y} r="2.8" fill="#fff" /></g>
      ))}
      <path d="M40 600C120 548 230 552 330 552S560 548 620 600Z" fill="var(--tree-soil)" />
    </svg>
  );
}

export default memo(GoalTree);
