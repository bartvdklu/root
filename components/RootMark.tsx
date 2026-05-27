type Props = { size?: number; withCursor?: boolean };

export default function RootMark({ size = 24, withCursor = false }: Props) {
  return (
    <svg
      viewBox="0 0 200 180"
      width={size * (200 / 180)}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <rect strokeWidth="3" x="1.5" y="1.5" width="197" height="177" rx="18" />
        <rect strokeWidth="1.6" x="14" y="14" width="172" height="152" rx="10" />
        <circle strokeWidth="2.2" cx="72" cy="72" r="26" />
        <circle strokeWidth="2.2" cx="128" cy="72" r="26" />
        <line strokeWidth="2.2" x1="98" y1="72" x2="102" y2="72" />
        <line strokeWidth="2.2" x1="46" y1="70" x2="30" y2="68" />
        <line strokeWidth="2.2" x1="154" y1="70" x2="170" y2="68" />
        <path strokeWidth="2.2" d="M26 136 L38 148 L26 160" />
        <line strokeWidth="2.2" x1="46" y1="148" x2="90" y2="148" />
        <rect
          strokeWidth="2"
          x="94"
          y="140"
          width="12"
          height="18"
          rx="2"
          opacity={withCursor ? '1' : '0.6'}
        >
          {withCursor && (
            <animate attributeName="opacity" values="1;0;1" dur="1.05s" repeatCount="indefinite" />
          )}
        </rect>
      </g>
    </svg>
  );
}
