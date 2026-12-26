import { useId } from "react";

export function CableCar() {
  const id = useId();
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="-50 -50 100 100"
      overflow="visible"
      aria-hidden="true"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={`${id}-shell`}>
          <stop stopColor="#ae330b" />
          <stop offset=".22" stopColor="#ff7c0c" />
          <stop offset=".52" stopColor="#ffad32" />
          <stop offset=".8" stopColor="#fb6905" />
          <stop offset="1" stopColor="#9f2c0d" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x2="0" y2="1">
          <stop stopColor="#082033" />
          <stop offset=".52" stopColor="#568eae" />
          <stop offset="1" stopColor="#0d334c" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#102c40">
        <path d="M-1200 183 1200-297" strokeWidth="1.8" />
        <path
          d="m-11-55 23-4.6M4-58l-9 14q-4 7 6 14"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
      <rect x="-19" y="-33" width="38" height="8" rx="3" fill="#0a2030" />
      <rect x="-23" y="31" width="46" height="6" rx="3" fill="#091f30" />
      <path
        d="M-24-27Q0-33 24-27C33-24 39 11 33 25Q29 36 0 35Q-29 36-33 25C-39 11-33-24-24-27Z"
        fill={`url(#${id}-shell)`}
        stroke="#95320f"
        strokeWidth="1.5"
      />
      <path
        d="M-23-25Q0-31 23-25"
        fill="none"
        stroke="#ffda8d"
        strokeWidth="2"
      />
      <path
        d="M-22-20Q0-24 22-20Q29-18 31 12Q0 18-31 12Q-29-18-22-20Z"
        fill={`url(#${id}-glass)`}
        stroke="#071e33"
        strokeWidth="2.5"
      />
      <path
        d="m-29 5 9-5 6 4 12-10 9 7 6-3 8 6 8-3 1 10q-30 6-60 0Z"
        fill="#0b273c"
      />
      <path
        d="m-18-19 9-1-13 32-7-1ZM10-20h5L2 13h-6Z"
        fill="#d1f3ff"
        opacity=".36"
      />
      <path
        d="M-15-21v35M0-22v37M15-21v35"
        fill="none"
        stroke="#091e2e"
        strokeWidth="3"
      />
      <path
        d="M-31 26q31 7 62 0"
        fill="none"
        stroke="#a4340b"
        opacity=".6"
        strokeWidth="2"
      />
      <rect x="-9" y="20" width="18" height="3" rx="1.5" fill="#fff3d9" />
    </svg>
  );
}

export function RentalSkis() {
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="-50 -50 100 100"
      overflow="visible"
      aria-hidden="true"
      strokeLinejoin="round"
    >
      <ellipse
        cx="5"
        cy="44"
        rx="43"
        ry="4"
        fill="#133a58"
        opacity=".35"
        transform="rotate(-5 5 44)"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <g transform="translate(20 44) rotate(14)">
            <path d="M0 0v-69" stroke="#132a3b" strokeWidth="3" />
            <path d="M-1-7v-49" stroke="#c4e4ec" strokeWidth="1" />
            <path
              d="M1-70q11 11 3 13l-3-3"
              fill="none"
              stroke="#172d3c"
              strokeWidth="2"
            />
            <rect x="-3" y="-73" width="6" height="16" rx="2" fill="#0b2030" />
            <path d="M-3-69h6" stroke="#ff8615" strokeWidth="2.5" />
            <path
              d="M-6-6H6"
              stroke="#142a3d"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
          <g transform="translate(6 44) rotate(8)">
            <path
              d="M-5 0Q-3-36-6-80Q-7-93 0-93T6-80Q3-36 5 0Z"
              fill={side === 1 ? "#ff770b" : "#0c304c"}
              stroke="#081f31"
              strokeWidth="1.5"
            />
            <path
              d="M-5.6-80 5.8-74 5.3-66-5.2-72ZM-5-67 5-61 5-57-5-63Z"
              fill={side === 1 ? "#09253e" : "#ff8613"}
            />
            <path
              d="M-4-83q0-7 4-7M-3-57v16"
              fill="none"
              stroke="#fff"
              opacity=".65"
              strokeWidth="1.5"
            />
            <rect
              x="-3.5"
              y="-42"
              width="7"
              height="35"
              rx="2"
              fill="#4d6473"
            />
            <rect x="-5" y="-42" width="10" height="12" rx="2" fill="#091928" />
            <rect x="-5" y="-18" width="10" height="11" rx="2" fill="#091928" />
            <path d="M-3-38h6M-3-14h6" stroke="#dcebf3" strokeWidth="3" />
          </g>
        </g>
      ))}
      <path d="M-24 45q8-6 15-3l10 2q8-4 22 0l-28 4Z" fill="#ebf6fc" />
    </svg>
  );
}

export function SkiWorkshop() {
  const id = useId();
  return (
    <svg
      width="100%"
      height="100%"
      viewBox="-50 -50 100 100"
      overflow="visible"
      aria-hidden="true"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={`${id}-sign`} x2="0" y2="1">
          <stop stopColor="#ff991b" />
          <stop offset="1" stopColor="#e45406" />
        </linearGradient>
      </defs>
      <ellipse cy="43" rx="49" ry="5" fill="#173d60" opacity=".35" />
      <path d="M20-13v-24h11v29Z" fill="#213c4e" />
      <rect x="18" y="-39" width="15" height="5" rx="2" fill="#f2fcff" />
      <path
        d="M-41-7 0-37 41-7v49h-82Z"
        fill="#16354b"
        stroke="#091e32"
        strokeWidth="2"
      />
      <path
        d="M-40 2h80M-40 10h80M-40 18h80M-40 26h80M-40 34h80"
        stroke="#37566a"
        strokeWidth="2"
      />
      <path
        d="M-47-4 0-40 47-4"
        stroke="#081f33"
        fill="none"
        strokeWidth="10"
      />
      <path
        d="M-49-4q-3-5 4-10l38-29q7-6 14 0l38 29q7 5 4 10-4 5-10-1L0-34-39-5q-6 6-10 1Z"
        fill="#f7fcff"
        stroke="#a6c8d9"
        strokeWidth="1.5"
      />
      <path
        d="M-41-6q5-5 10-7v9q-2 6-5 0v-3q-4 7-5 1ZM27-14l8 6q-2 5-5 2Z"
        fill="#eef9ff"
      />
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 30} 0)`}>
          <rect
            x="-7"
            y="6"
            width="14"
            height="21"
            rx="1"
            fill="#ffc460"
            stroke="#081e32"
            strokeWidth="2"
          />
          <path d="M0 6v21M-7 16h14" stroke="#26374a" strokeWidth="2" />
          <path
            d="M-8 27H8"
            stroke="#eaf7ff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
      <path d="M-14 13h28v30h-28Z" fill="#081d2d" />
      <path d="M0 18v24" stroke="#3b5969" strokeWidth="2" />
      <circle cy=".5" r="21.5" fill="#081b2a" />
      <circle
        cy="-1"
        r="19"
        fill={`url(#${id}-sign)`}
        stroke="#ffcd77"
        strokeWidth="1.5"
      />
      <path
        d="M4-12q3-1 5 0L4-7l1 4 4 1 4-5q2 10-8 10L-6 12q-3 2-5-1t0-5L-2-4q-1-6 6-8Z"
        fill="#fff"
        fillRule="evenodd"
      />
      <circle cx="-8" cy="8.5" r="1.4" fill="#ed6207" />
      <path
        d="M-48 43q5-9 15-6 7-5 20 3l16 2q11-6 18-4 18-9 27 4-55 7-96 1Z"
        fill="#f2fbff"
      />
    </svg>
  );
}
