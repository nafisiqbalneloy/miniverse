const M = "M4.5 36V15.5H10L20 26 30 15.5H35.5V36H28.5V25.8L20 34.5 11.5 25.8V36Z";
/** The MiniVerse logo: an M that is also a figure with its arms up. Same shape as src/app/icon.svg. */
export function Logo() {
  return (
    <svg className="mark" viewBox="2 0 36 42" aria-hidden>
      <g strokeWidth="2.4" strokeLinejoin="round">
        <path d={M} transform="translate(0 3)" fill="#dda21c" stroke="#dda21c" />
        <path d={M} fill="#ffd93b" stroke="#ffd93b" />
      </g>
      <g className="noggin">
        <rect x="14" y="5.5" width="12" height="12.5" rx="4.2" fill="#4a63d0" />
        <rect x="14" y="3.5" width="12" height="12.5" rx="4.2" fill="#6f8bff" />
      </g>
    </svg>
  );
}
