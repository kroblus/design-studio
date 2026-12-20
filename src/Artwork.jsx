import React from 'react'
const ink = '#181815',
  orange = '#ff5a29',
  blue = '#949ff8',
  yellow = '#ffdc6c',
  white = '#fffef7'
function Stars({ x, y, size = 1 }) {
  return (
    <path
      transform={'translate(' + x + ' ' + y + ') scale(' + size + ')'}
      d="M0 -17 Q2 -1 14 0 Q1 2 0 17 Q-2 1 -14 0 Q-2 -2 0 -17Z"
      strokeWidth="1.7"
      fill={ink}
    />
  )
}
function Strokes({ x, y, r = 0 }) {
  return (
    <path
      fill="none"
      d="M0 0l-11 -9m20 4l-6 -14m-9 28l-11 -4"
      transform={'translate(' + x + ' ' + y + ') rotate(' + r + ')'}
    />
  )
}
function Pointer({ x, y, r = 0 }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + r + ')'}>
      <path d="M0 0L7 50L18 39L28 57H35L41 53L29 33L48 29L43 23Z" fill={ink} />
      <path d="M0 0L5 48L16 36L28 56L37 50L25 30L44 26Z" fill={white} />
      <path d="M6 10l3 27 7-8 14 21 2-2 -14-20 14-4Z" fill={ink} stroke="none" />
    </g>
  )
}
function Art({ n }) {
  switch (n) {
    case 0:
      return (
        <>
          <Stars x={82} y={93} size={0.84} />
          <Stars x={287} y={41} size={0.8} />
          <path
            d="M70 69C29 111 111 157 186 136S320 97 299 71q-4-6-19-5"
            strokeWidth="1.6"
            strokeDasharray="4 6"
            fill="none"
          />
          <g transform="translate(179 49) rotate(-9)">
            {[42, 21, 0].map((y, i) => (
              <g key={i} transform={'translate(0 ' + y + ')'}>
                <path d="M-81 0L-10 -29Q-4 -32 3 -29L80 -3Q84 0 80 4L8 35Q2 37 -4 35L-80 6Z" fill={ink} />
                <path
                  d="M-81 0L-7 -31Q-3 -33 2 -31L80 -5Q83 -3 80 -1L7 30Q4 32 -2 30L-81 4Q-85 2 -81 0Z"
                  fill={[white, blue, white][i]}
                />
              </g>
            ))}
            <path fill={orange} d="M-58 2L-29 -11L22 5L-7 18Z" />
            <path d="M-16 -16L28 -2M1 -21L50 -6M-24 -12L16 1" strokeWidth="3.5" />
          </g>
          <Pointer x={224} y={88} r={-7} />
          <Strokes x={106} y={40} r={15} />
        </>
      )
    case 1:
      return (
        <>
          <Stars x={279} y={51} size={0.82} />
          <Stars x={99} y={107} size={0.65} />
          <g transform="translate(161 116) rotate(-23)">
            {[109, 80, 48, 16, -12].map((a, i) => (
              <g key={a} transform={'rotate(' + a + ')'}>
                <rect x="-19" y="-94" width="45" height="116" rx="5" fill={ink} />
                <rect x="-22" y="-97" width="45" height="116" rx="5" fill={white} />
                <path
                  d="M-21 -68v-23q0 -5 5 -5h33q5 0 5 5v23Z"
                  fill={['#f9bd42', '#84c6a6', blue, '#ff9ba1', orange][i]}
                  stroke="none"
                />
                <path
                  d="M-21 -67h43v27h-43z"
                  stroke="none"
                  fill={['#ffdb65', '#b1e1c6', '#b3bafa', '#ffc2c9', '#ff9066'][i]}
                />
                <path
                  d="M-21 -40h43v22h-43z"
                  stroke="none"
                  fill={['#ffeaae', '#d3f3da', '#d7d9fe', '#ffdbe0', '#ffb792'][i]}
                />
                <path d="M-21 -68h43m-43 27h43m-43 23h43" strokeWidth="1.5" />
              </g>
            ))}
            <circle r="6" fill={ink} />
            <circle r="2" fill={white} stroke="none" />
          </g>
          <path d="M261 124q41 0 51-23M300 98l14-5 1 15" fill="none" />
        </>
      )
    case 2:
      return (
        <>
          <g transform="rotate(-6 185 80)">
            <path
              d="M70 30H280M70 109H280M70 62H280M100 15V132M249 15V132"
              strokeWidth="1.45"
              strokeDasharray="6 4"
              fill="none"
            />
            <text
              x="105"
              y="108"
              fontSize="114"
              fontWeight="bold"
              fontFamily="Georgia,Times New Roman,serif"
              fill={ink}
              stroke="none"
              letterSpacing="-6"
            >
              Aa
            </text>
            {[
              [100, 30],
              [249, 30],
              [100, 109],
              [249, 109],
            ].map(([x, y]) => (
              <rect
                key={x + '-' + y}
                x={x - 5}
                y={y - 5}
                width={10}
                height={10}
                fill={white}
                strokeWidth="2"
              />
            ))}
          </g>
          <g transform="translate(235 134) rotate(38)">
            <rect x="-10" y="-103" width="21" height="80" fill={orange} />
            <path d="M1 -103v80M-9 -87h19" fill="none" strokeWidth="2" />
            <rect x="-10" y="-110" width="21" height="13" rx="3" fill={white} />
            <path d="M-10 -23L0 0L11 -23Z" fill={white} />
            <path d="M-3 -8L0 0L4 -8Z" fill={ink} />
          </g>
          <Stars x={78} y={70} size={0.72} />
          <Stars x={224} y={135} size={0.5} />
        </>
      )
    case 3:
      return (
        <>
          <path fill="none" d="M181 56v36m-72 5v-19q0-5 6-5h134q5 0 5 5v20" />
          {[
            [181, 37, white],
            [109, 112, yellow],
            [181, 112, white],
            [254, 112, orange],
          ].map(([x, y, c], i) => (
            <g key={i} transform={'translate(' + x + ' ' + y + ') rotate(' + [-6, 6, -4, 7][i] + ')'}>
              <rect x="-26" y="-17" width="56" height="40" rx="5" fill={ink} />
              <rect x="-28" y="-20" width="56" height="40" rx="5" fill={c} />
              <path d="M-16 -5h31M-16 4h20" strokeWidth="4" />
            </g>
          ))}
          <Stars x={111} y={46} />
          <Pointer x={233} y={21} r={-8} />
        </>
      )
    case 4:
      return (
        <>
          <g transform="rotate(-8 180 70)">
            <rect x={106} y={41} width={152} height={70} rx={35} fill={ink} />
            <rect x={101} y={34} width={152} height={70} rx={35} fill={orange} />
            <circle cx={216} cy={69} r={27} fill={white} />
            <path d="M126 68l11 12 19-22" strokeWidth="6" fill="none" />
          </g>
          <path
            transform="translate(197 85) rotate(-12)"
            d="M0 48Q-4 36 -14 28Q-21 21 -15 17T-2 22V-5Q-1 -15 8 -10L10 -6V11Q18 5 23 14Q33 9 36 19Q47 16 48 28L46 47Q44 52 39 56L9 56Z"
            fill={white}
          />
          <Stars x={76} y={86} size={0.78} />
          <Strokes x={261} y={38} r={90} />
        </>
      )
    default:
      return (
        <>
          <g transform="rotate(-11 168 80)">
            <path
              d="M117 36L140 42L147 17L168 33L187 10L201 37L226 25L222 53L248 61L225 79L241 101L215 103L215 130L190 120L174 144L158 121L132 135L134 109L107 110L117 87L92 74L117 61Z"
              fill={yellow}
            />
            <ellipse cx="153" cy="66" rx="4" ry="12" fill={ink} />
            <ellipse cx="187" cy="66" rx="4" ry="12" fill={ink} />
            <path d="M144 85q27 35 51 -2" fill="none" strokeWidth="4" />
          </g>
          <path d="M259 54C224 47 243 12 260 32C273 3 303 32 259 54Z" fill={orange} />
          <Stars x={264} y={106} />
          <Stars x={77} y={62} size={0.7} />
        </>
      )
  }
}
export function Cover({ n }) {
  return (
    <div className={'cover art' + n} aria-hidden="true">
      <svg viewBox="0 0 364 154" width="100%" height="100%">
        <defs>
          <filter id={'rough' + n} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="3" result="noise" seed="3" />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="2.1"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
        <g
          stroke={ink}
          strokeWidth="2.8"
          strokeLinejoin="round"
          strokeLinecap="round"
          filter={'url(#rough' + n + ')'}
        >
          <Art n={n} />
        </g>
      </svg>
    </div>
  )
}
export function Scribble() {
  return (
    <svg className="scribble" viewBox="0 0 192 20" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path
        d="M2 13Q70 -4 188 7Q192 9 188 10C125 9 80 9 44 17L37 14Q89 3 173 7Q90 3 4 17Z"
        stroke="#fa5526"
        fill="#fa5526"
        strokeWidth="1.5"
      />
    </svg>
  )
}
