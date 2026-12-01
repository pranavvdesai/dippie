type Props = {
  className?: string
  hugging?: boolean
}

export function BoyAvatar({ className = '', hugging = false }: Props) {
  return (
    <svg
      className={`avatar boy-avatar ${className}`}
      viewBox="0 0 120 160"
      role="img"
      aria-label="Dan avatar"
    >
      <ellipse cx="60" cy="148" rx="28" ry="8" fill="rgba(40,50,90,0.18)" />
      <path d="M40 72c0 24 7 50 20 58 13-8 20-34 20-58z" fill="#1f3a68" />
      <path
        d="M42 74c5 16 10 30 18 38 8-8 13-22 18-38"
        fill="#2f5ca8"
        opacity="0.45"
      />
      <circle cx="60" cy="48" r="26" fill="#f2c7a0" />
      <path
        d="M34 46c3-20 14-30 26-30s23 10 26 30c-7-6-15-8-26-8s-19 2-26 8z"
        fill="#2a1d16"
      />
      <circle cx="50" cy="50" r="3" fill="#1d140f" />
      <circle cx="70" cy="50" r="3" fill="#1d140f" />
      <path
        d="M52 62c4 4 12 4 16 0"
        stroke="#8a5a3a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M51 65c1 7 4 11 9 11s8-4 9-11c-2.5 2.5-5.5 3.5-9 3.5s-6.5-1-9-3.5z"
        fill="#2a1d16"
      />
      <rect x="48" y="88" width="10" height="28" rx="5" fill="#f2c7a0" />
      <rect x="62" y="88" width="10" height="28" rx="5" fill="#f2c7a0" />
      {hugging ? (
        <>
          <path
            d="M30 86c10 10 20 12 28 10"
            stroke="#f2c7a0"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M90 86c-10 10-20 12-28 10"
            stroke="#f2c7a0"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <>
          <path
            d="M36 86c-5 12-3 22 1 28"
            stroke="#f2c7a0"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M84 86c5 12 3 22-1 28"
            stroke="#f2c7a0"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      <path d="M54 24c4-8 10-10 14-4 2 8-4 12-8 12s-8-2-6-8z" fill="#2a1d16" />
      <text
        x="60"
        y="86"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fontFamily="Nunito, sans-serif"
        fill="#ffffff"
      >
        DAN
      </text>
    </svg>
  )
}
