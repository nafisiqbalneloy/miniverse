const SHAPES = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 21 21",
  camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  plus: "M12 4v16M4 12h16",
  eye: "M2 12c2.5-4.5 6-7 10-7s7.5 2.5 10 7c-2.5 4.5-6 7-10 7s-7.5-2.5-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  door: "M13 4h7v16h-7M3 12h11M10 8l4 4-4 4",
  figure: "M8.5 3.5h7v6h-7zM7 12.5h10l1.5 8h-13z",
};
/** A small line picture inside a button. Each one moves in its own way when the button is pointed at. */
export function Icon({ name }: { name: keyof typeof SHAPES }) {
  return (
    <svg viewBox="0 0 24 24" className={`ic ic-${name}`} aria-hidden>
      <path d={SHAPES[name]} />
    </svg>
  );
}
