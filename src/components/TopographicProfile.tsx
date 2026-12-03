interface TopographicProfileProps {
  points: number[];
  altitudeM: number;
  label?: string;
}

export function TopographicProfile({ points, altitudeM, label }: TopographicProfileProps) {
  const width = 320;
  const height = 64;
  const paddingX = 6;
  const paddingY = 8;
  const usableW = width - paddingX * 2;
  const usableH = height - paddingY * 2;

  const coords = points.map((val, idx) => {
    const x = paddingX + (idx / Math.max(points.length - 1, 1)) * usableW;
    const y = height - paddingY - (val / 100) * usableH;
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = coords[i - 1];
      const midX = ((prev.x + pt.x) / 2).toFixed(1);
      return `Q ${prev.x.toFixed(1)} ${prev.y.toFixed(1)}, ${midX} ${((prev.y + pt.y) / 2).toFixed(1)} T ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${height} L ${coords[0].x.toFixed(1)} ${height} Z`;

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between text-xs text-[#555F58] mb-1.5">
        <span className="truncate pr-2">{label || 'Perfil del relleu proper'}</span>
        <span className="font-mono tabular-nums text-[#171C18] shrink-0">{altitudeM} m alt.</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-14 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="topoFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B4D3E" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#1B4D3E" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <line
          x1={paddingX}
          y1={height - paddingY}
          x2={width - paddingX}
          y2={height - paddingY}
          stroke="#DCE0DC"
          strokeWidth="1"
          strokeDasharray="2 3"
        />
        <line
          x1={paddingX}
          y1={height / 2}
          x2={width - paddingX}
          y2={height / 2}
          stroke="#E7EAE7"
          strokeWidth="1"
          strokeDasharray="2 4"
        />
        <path d={areaPath} fill="url(#topoFill)" />
        <path
          d={linePath}
          fill="none"
          stroke="#1B4D3E"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
