/** Big lettering built from little bricks. Letters are our own 5 by 7 grid; add a letter here before using it. */
const LETTERS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".####"],
  f: ["..##", ".#..", "####", ".#..", ".#..", ".#..", ".#.."],
  h: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"],
  l: ["#", "#", "#", "#", "#", "#", "#"],
  m: [".....", ".....", "####.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  r: ["....", "....", "#.##", "##..", "#...", "#...", "#..."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  " ": ["..", "..", "..", "..", "..", "..", ".."],
};
const S = 10;

export function BrickText({ lines, className }: { lines: string[]; className?: string }) {
  const bricks: [number, number][] = [];
  let wide = 0;
  lines.forEach((line, row) => {
    let x = 0;
    for (const ch of line) {
      const g = LETTERS[ch];
      if (!g) continue;
      g.forEach((r, y) =>
        [...r].forEach((c, i) => {
          if (c === "#") bricks.push([x + i, row * 9 + y]);
        }),
      );
      x += g[6].length + 1;
    }
    wide = Math.max(wide, x - 1);
  });
  return (
    <svg viewBox={`0 0 ${wide * S} ${(lines.length * 9 - 2) * S + 3}`} className={className} aria-hidden>
      {bricks.map(([x, y]) => (
        <rect key={`s${x}-${y}`} x={x * S} y={y * S + 3} width={S} height={S} fill="#b57a00" />
      ))}
      {bricks.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x * S} ${y * S})`}>
          <rect x="0.3" y="0.3" width="9.4" height="9.4" rx="1.1" fill="#ffd93b" />
          <circle cx="5" cy="5.5" r="2.7" fill="#d99c00" />
          <circle cx="5" cy="4.7" r="2.7" fill="#ffe87f" />
        </g>
      ))}
    </svg>
  );
}
