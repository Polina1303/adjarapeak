import { useId } from "react";

export const LENS_PATH =
  "M0 -86 C78 -86 145 -82 173 -65 Q196 -52 198 -15 C201 46 186 72 144 83 C110 92 70 93 48 77 C25 60 22 36 0 36 C-22 36 -25 60 -48 77 C-70 93 -110 92 -144 83 C-186 72 -201 46 -198 -15 Q-196 -52 -173 -65 C-145 -82 -78 -86 0 -86 Z";

const STRAP_PATH =
  "M187 -48 L216 -43 Q235 -40 236 -30 L236 30 Q234 40 226 41 L181 50Z";

export function SkiGogglesFrame() {
  const id = useId();
  const url = (name: string) => `url(#${id}-${name})`;
  const lens = `#${id}-lens`;

  return (
    <svg
      viewBox="-240 -104 480 208"
      width="100%"
      height="100%"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      fill="none"
    >
      <defs>
        <path id={`${id}-lens`} d={LENS_PATH} />
        <clipPath id={`${id}-glass`}>
          <use href={lens} />
        </clipPath>
        <clipPath id={`${id}-outside`}>
          <path
            clipRule="evenodd"
            d={`M-280 -150H280V160H-280Z ${LENS_PATH}`}
          />
        </clipPath>
        <filter id={`${id}-shade`} x="-25%" y="-40%" width="150%" height="190%">
          <feDropShadow
            dx="0"
            dy="12"
            stdDeviation="11"
            floodColor="#03182f"
            floodOpacity=".39"
          />
        </filter>
        <linearGradient id={`${id}-fabric`} x2="0" y2="1">
          <stop stopColor="#06131e" />
          <stop offset=".33" stopColor="#354151" />
          <stop offset=".67" stopColor="#111b2a" />
          <stop offset="1" stopColor="#040b12" />
        </linearGradient>
        <pattern
          id={`${id}-weave`}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M1 0V3"
            stroke="white"
            strokeOpacity=".11"
            strokeWidth="1.3"
          />
        </pattern>
        <clipPath id={`${id}-strap`}>
          <path d={STRAP_PATH} />
        </clipPath>
        <g id={`${id}-band`} clipPath={url("strap")}>
          <path d={STRAP_PATH} fill={url("fabric")} />
          <path d={STRAP_PATH} fill={url("weave")} />
          <path d="M223 -50h4V50h-4ZM230 -50h1.5V50H230Z" fill="#fa8209" />
          <path d="M192 -48h19V50h-19Z" fill="#080e15" />
          <path d="M209 -48h2V50h-2Z" fill="#3f4b5a" />
        </g>
        <linearGradient id={`${id}-frame`} x2="0" y2="1">
          <stop stopColor="#546577" />
          <stop offset=".25" stopColor="#15222d" />
          <stop offset=".5" stopColor="#06111e" />
          <stop offset=".75" stopColor="#334153" />
          <stop offset="1" stopColor="#070c11" />
        </linearGradient>
        <linearGradient id={`${id}-bevel`} x2="1" y2="1">
          <stop stopColor="#687582" />
          <stop offset=".25" stopColor="#151c25" />
          <stop offset=".5" stopColor="#060e14" />
          <stop offset=".75" stopColor="#475469" />
          <stop offset="1" stopColor="#151f2b" />
        </linearGradient>
        <radialGradient
          id={`${id}-edge`}
          gradientUnits="userSpaceOnUse"
          cx="0"
          cy="-8"
          r="208"
        >
          <stop offset=".28" stopColor="#ff8f05" stopOpacity="0" />
          <stop offset=".73" stopColor="#ff8f05" stopOpacity=".064" />
          <stop offset="1" stopColor="#ff8f05" stopOpacity=".47" />
        </radialGradient>
        <linearGradient id={`${id}-tint`} x2="0" y2="1">
          <stop stopColor="#ff9c00" stopOpacity=".58" />
          <stop offset=".25" stopColor="#ffdf70" stopOpacity=".09" />
          <stop offset=".5" stopColor="#fcdb55" stopOpacity="0" />
          <stop offset=".75" stopColor="#fa7808" stopOpacity=".19" />
          <stop offset="1" stopColor="#c44712" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id={`${id}-glare`} x2="0" y2="1">
          <stop stopColor="#e3f6ff" stopOpacity=".31" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
      </defs>

      <g clipPath={url("outside")}>
        <use href={lens} fill="#040c13" filter={url("shade")} />
        <use href={`#${id}-band`} />
        <use href={`#${id}-band`} transform="scale(-1 1)" />
      </g>
      <g clipPath={url("glass")}>
        <use href={lens} fill="#ffae17" fillOpacity=".08" />
        <use href={lens} fill={url("edge")} />
        <use href={lens} fill={url("tint")} />
        <path d="M-210 -90H210V-48Q80 -72 -200 18Z" fill={url("glare")} />
        <path
          d="M-200 -35Q-184 -79 -66 -77Q-157 -60 -203 30Z"
          fill={url("glare")}
        />
      </g>
      <use
        href={lens}
        transform="translate(0 3)"
        stroke="#070f17"
        strokeWidth="21"
      />
      <use href={lens} stroke={url("frame")} strokeWidth="19" />
      <use href={lens} stroke="#0c1420" strokeWidth="13" />
      <use href={lens} stroke={url("bevel")} strokeWidth="7" />
      <use href={lens} stroke="#ffb84d" strokeWidth="2.6" />
      <use href={lens} stroke="white" strokeOpacity=".6" />
      <path
        d="M-181 -49Q-165 -77 -50 -78 M174 -55Q190 -42 191 -13"
        stroke="white"
        strokeOpacity=".6"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
