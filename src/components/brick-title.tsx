/** Big lettering built from little bricks. Letters are our own 5 by 7 grid; add a letter here before using it. */
const LETTERS: Record<string, string[]> = {
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  h: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "#...#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  w: [".....", ".....", "#.#.#", "#.#.#", "#.#.#", "#.#.#", ".####"],
  f: ["..##", ".#..", "####", ".#..", ".#..", ".#..", ".#.."],
  y: [".....", ".....", "#...#", "#...#", "#...#", ".####", "....#", ".###."],
  u: [".....", ".....", "#...#", "#...#", "#...#", "#...#", ".####"],
  r: ["....", "....", "#.##", "##..", "#...", "#...", "#..."],
  m: [".....", ".....", "####.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  i: ["#", ".", "#", "#", "#", "#", "#"],
  n: [".....", ".....", "####.", "#...#", "#...#", "#...#", "#...#"],
  g: [".....", ".....", ".####", "#...#", "#...#", ".####", "....#", ".###."],
  s: [".....", ".....", ".####", "#....", ".###.", "....#", "####."],
  ".": [".", ".", ".", ".", ".", ".", "#"],
  " ": ["..", "..", "..", "..", "..", "..", ".."],
};
const PAINT = {
  coral: { side: "#cf6058", top: "#ec7f76", stud: "#f6a59e" },
  blue: { side: "#4c7bc0", top: "#6b9ade", stud: "#96bbee" },
};

export function BrickTitle({ lines }: { lines: [string, keyof typeof PAINT][] }) {
  const bricks: { x: number; y: number; paint: (typeof PAINT)["blue"] }[] = [];
  let wide = 0;
  lines.forEach(([text, color], row) => {
    let x = 0;
    for (const ch of text) {
      const g = LETTERS[ch];
      if (!g) continue;
      g.forEach((r, y) =>
        [...r].forEach((c, i) => {
          if (c === "#") bricks.push({ x: (x + i) * 10, y: (row * 9.5 + y) * 10, paint: PAINT[color] });
        }),
      );
      x += g[0].length + 1;
    }
    wide = Math.max(wide, x - 1);
  });
  return (
    <svg className="title" viewBox={`0 0 ${wide * 10} ${lines.length * 95 - 8}`} aria-hidden>
      {bricks.map((b) => (
        <rect key={`${b.x},${b.y}`} x={b.x} y={b.y + 3} width="10" height="10" fill={b.paint.side} />
      ))}
      {bricks.map((b) => (
        <g key={`${b.x},${b.y}`} transform={`translate(${b.x} ${b.y})`}>
          <rect x="0.3" y="0.3" width="9.4" height="9.4" rx="1.2" fill={b.paint.top} />
          <circle cx="5" cy="5.6" r="2.7" fill={b.paint.side} />
          <circle cx="5" cy="4.8" r="2.7" fill={b.paint.stud} />
        </g>
      ))}
    </svg>
  );
}
