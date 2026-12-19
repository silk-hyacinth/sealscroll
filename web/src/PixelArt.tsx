// Shows a sprite made of text as a small picture, where each letter is one square.
type Props = { rows: string[]; colors: Record<string, string>; scale: number };

export function PixelArt({ rows, colors, scale }: Props) {
  const width = rows[0].length;
  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      width={width * scale}
      height={rows.length * scale}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {rows.flatMap((row, y) =>
        [...row].map((c, x) => colors[c] && <rect key={`${x},${y}`} x={x} y={y} width="1" height="1" fill={colors[c]} />),
      )}
    </svg>
  );
}
