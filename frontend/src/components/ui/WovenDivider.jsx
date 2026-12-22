/* Repeating interlocking geometric ribbon bridging two full-bleed color bands */
export default function WovenDivider({ topColor = '#2052eb', bottomColor = '#fadbe5' }) {
  const top = encodeURIComponent(topColor);
  const bottom = encodeURIComponent(bottomColor);
  const svg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='76' height='76' viewBox='0 0 76 76'%3E%3Crect width='76' height='76' fill='${top}'/%3E%3Cpath d='M0 38 C19 38 19 10 38 10 C57 10 57 38 76 38 L76 76 L0 76 Z' fill='${bottom}'/%3E%3Cpath d='M19 38 C28 38 28 56 38 56 C48 56 48 38 57 38' stroke='${top}' stroke-width='4.5' fill='none' stroke-linecap='round' opacity='0.18'/%3E%3C/svg%3E")`;

  return (
    <div
      aria-hidden="true"
      className="woven-ribbon no-print"
      style={{ backgroundImage: svg }}
    />
  );
}
