type Props = {
  className?: string
  hugging?: boolean
}

export function GirlAvatar({ className = '', hugging = false }: Props) {
  return (
    <svg
      className={`avatar girl-avatar ${className}`}
      viewBox="0 0 120 160"
      role="img"
      aria-label="Kashu avatar"
    >
      <ellipse cx="60" cy="148" rx="28" ry="8" fill="rgba(90,60,80,0.18)" />
      <path
        d="M38 70c0 26 8 54 22 62 14-8 22-36 22-62z"
        fill="#ffd6e8"
      />
      <path
        d="M40 72c6 18 12 34 20 42 8-8 14-24 20-42"
        fill="#ff9ec7"
        opacity="0.55"
      />
      <circle cx="60" cy="48" r="26" fill="#ffe0c2" />
      <path
        d="M34 48c2-24 16-36 26-36s24 12 26 36c-8-8-16-10-26-10s-18 2-26 10z"
        fill="#4a2c1a"
      />
      <path
        d="M28 58c4 18 14 28 32 28s28-10 32-28c-10 8-22 10-32 10s-22-2-32-10z"
        fill="#4a2c1a"
      />
      <circle cx="50" cy="50" r="3" fill="#2b1a14" />
      <circle cx="70" cy="50" r="3" fill="#2b1a14" />
      <path
        d="M52 62c4 5 12 5 16 0"
        stroke="#c45a7a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="44" cy="56" r="3.5" fill="#ffb3c9" opacity="0.7" />
      <circle cx="76" cy="56" r="3.5" fill="#ffb3c9" opacity="0.7" />
      <rect x="48" y="88" width="10" height="28" rx="5" fill="#ffe0c2" />
      <rect x="62" y="88" width="10" height="28" rx="5" fill="#ffe0c2" />
      {hugging ? (
        <>
          <path
            d="M28 86c10 8 18 10 26 8"
            stroke="#ffe0c2"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M92 86c-10 8-18 10-26 8"
            stroke="#ffe0c2"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </>
      ) : (
        <>
          <path
            d="M34 86c-6 14-4 24 2 30"
            stroke="#ffe0c2"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M86 86c6 14 4 24-2 30"
            stroke="#ffe0c2"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </>
      )}
      <circle cx="88" cy="34" r="5" fill="#ff7eb6" />
      <path
        d="M48 118c4 8 10 14 12 18 2-4 8-10 12-18"
        fill="#ff8fb8"
      />
      <text
        x="60"
        y="86"
        textAnchor="middle"
        fontSize="11"
        fontWeight="800"
        fontFamily="Nunito, sans-serif"
        fill="#c2467d"
      >
        K
      </text>
    </svg>
  )
}
