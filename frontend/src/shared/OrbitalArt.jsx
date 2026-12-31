const stars = [
  [54, 70], [112, 116], [155, 61], [186, 136], [213, 32], [238, 84], [276, 53], [292, 21],
  [308, 108], [337, 68], [368, 38], [389, 84], [411, 54], [433, 27], [453, 79], [480, 41],
  [502, 99], [521, 57], [535, 21], [563, 70], [584, 112], [598, 36], [627, 75], [652, 36],
]

export default function OrbitalArt() {
  return (
    <svg
      viewBox="0 0 680 214"
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[58%] animate-[orbit-reveal_.6s_ease-out_both] sm:block"
    >
      <defs>
        <radialGradient id="planetSurface" cx="28%" cy="0%" r="82%">
          <stop stopColor="var(--dw-star)" stopOpacity=".5" />
          <stop offset=".52" stopColor="var(--dw-planet)" />
          <stop offset="1" stopColor="var(--dw-planet)" />
        </radialGradient>
        <linearGradient id="orbitStroke">
          <stop stopColor="var(--dw-star)" stopOpacity="0" />
          <stop offset=".64" stopColor="var(--dw-star)" stopOpacity=".65" />
          <stop offset="1" stopColor="var(--dw-star)" stopOpacity=".18" />
        </linearGradient>
      </defs>
      {stars.map(([x, y], i) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r={i % 6 === 0 ? 1.65 : 0.85}
          fill="var(--dw-star)"
          opacity={i % 3 === 0 ? 0.72 : 0.38}
        />
      ))}
      <path
        d="M96 204C211 52 446 19 697 111M146 218C262 83 477 54 695 133M229 221C355 116 532 98 697 151"
        fill="none"
        stroke="url(#orbitStroke)"
      />
      <circle cx="534" cy="258" r="140" fill="url(#planetSurface)" stroke="var(--dw-star)" strokeOpacity=".62" />
      <circle cx="534" cy="258" r="146" fill="none" stroke="var(--dw-star)" strokeOpacity=".2" />
      <circle cx="534" cy="258" r="154" fill="none" stroke="var(--dw-star)" strokeOpacity=".12" />
      <path
        d="M195 202C304 155 508 107 615 115C691 120 685 151 616 178C530 212 358 233 280 225"
        fill="none"
        stroke="url(#orbitStroke)"
        strokeDasharray="3 6"
      />
      <g transform="translate(473 68)" stroke="var(--dw-star)">
        <circle r="8" fill="none" opacity=".5" />
        <circle r="2.5" fill="var(--dw-star)" />
        <path d="M0-12v-4M0 12v4M-12 0h-4M12 0h4" opacity=".85" />
      </g>
    </svg>
  )
}
