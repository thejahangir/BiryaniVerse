// Little pictures for "Cook for the occasion", each seen through a palace window.

const ARCH =
  'M4 118V50c0-9 7-11 10-17 4-9 13-9 19-14 6-5 11-9 17-17 6 8 11 12 17 17 6 5 15 5 19 14 3 6 10 8 10 17v68z';

const SKY = {
  wedding: ['#5d1027', '#b23a2e'],
  iftar: ['#3b2468', '#f08a3c'],
  eid: ['#0c2b3a', '#1d6b5a'],
  monsoon: ['#2c4257', '#6f93a8'],
};

const at = (seconds) => ({ animationDelay: `${seconds}s` });

/** String lights over marigold garlands. */
function Wedding() {
  const bulbs = [[14, 45], [26, 53], [38, 57], [50, 58], [62, 57], [74, 53], [86, 45]];
  return (
    <>
      <path d="M4 36Q50 80 96 36" fill="none" stroke="#ffd9a0" strokeWidth="1" />
      {bulbs.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r="3.2" fill="#ffd257" className="scene-twinkle" style={at(i * 0.35)} />
      ))}
      {[10, 22, 78, 90].map((x, i) => (
        <g key={x}>
          {[62, 69, 76, 83, 90].slice(0, i % 3 === 0 ? 5 : 3).map((y, n) => (
            <circle key={y} cx={x} cy={y} r="3.8" fill={n % 2 ? '#ffb02e' : '#f47b20'} />
          ))}
        </g>
      ))}
    </>
  );
}

/** Sunset behind a mosque, with a swinging lantern. */
function Iftar() {
  return (
    <>
      <circle cx="72" cy="76" r="13" fill="#ffd98a" />
      <path
        d="M4 98V84h6V62l3-6 3 6v22h8c0-11 8-15 15-22 7 7 15 11 15 22h42v14z"
        fill="#2a1747"
      />
      <path d="M39 62v-7" stroke="#2a1747" strokeWidth="1.6" />
      <g className="scene-swing">
        <path d="M62 10v18" stroke="#ffd98a" strokeWidth="1.2" />
        <path d="M56 33l6-6 6 6z" fill="#ffc04d" />
        <path d="M55 34h14l-2 17H57z" fill="#ffe9b3" stroke="#ffc04d" strokeWidth="2" />
        <path d="M62 34v17" stroke="#ffc04d" strokeWidth="1.4" />
        <path d="M56 51h12l-3 4h-6z" fill="#ffc04d" />
      </g>
    </>
  );
}

/** Crescent moon and stars. */
function Eid() {
  const stars = [[26, 42, 3.6], [38, 28, 2.6], [22, 64, 2.4], [80, 70, 3], [70, 84, 2], [34, 78, 2]];
  return (
    <>
      <circle cx="59" cy="50" r="27" fill="#ffe9b3" opacity=".13" className="scene-twinkle" />
      <path d="M66 31a21 21 0 1 0 8 33 18 18 0 1 1-8-33z" fill="#ffe3a1" />
      {stars.map(([x, y, r], i) => (
        <path
          key={x}
          d={`M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z`}
          fill="#fff3d0"
          className="scene-twinkle"
          style={at(i * 0.5)}
        />
      ))}
    </>
  );
}

/** Clouds and falling rain. */
function Monsoon() {
  const drops = [[20, 54], [32, 64], [44, 52], [56, 66], [68, 55], [80, 63], [26, 80], [50, 82], [74, 80]];
  return (
    <>
      {drops.map(([x, y], i) => (
        <path
          key={`${x}-${y}`}
          d={`M${x} ${y}l-3 9`}
          stroke="#d5ecf8"
          strokeWidth="2"
          strokeLinecap="round"
          className="scene-rain"
          style={at(i * -0.23)}
        />
      ))}
      <path
        d="M24 50a10 10 0 0 1 2-20 15 15 0 0 1 28-5 12 12 0 0 1 19 8 9 9 0 0 1 2 17z"
        fill="#eaf3f8"
      />
      <path d="M50 52a8 8 0 0 1 2-15 11 11 0 0 1 20-2 9 9 0 0 1 10 17z" fill="#b9cfdc" />
    </>
  );
}

const SCENES = { wedding: Wedding, iftar: Iftar, eid: Eid, monsoon: Monsoon };

/** The biryani pot in front of every scene. */
function Pot() {
  return (
    <>
      <path d="M42 80c-4-5 4-8 0-13M52 78c-4-6 4-9 0-15M62 80c-4-5 4-8 0-13" className="scene-steam" fill="none" stroke="#fff8ed" strokeWidth="2" strokeLinecap="round" />
      <path d="M30 92c3-9 11-6 20-9 9 3 17 0 20 9z" fill="#fff3d9" />
      <path d="M38 89l5-2M49 87l5 1M58 89l4-2" stroke="#f2951f" strokeWidth="2" strokeLinecap="round" />
      <path d="M27 91h46c2 0 3 1 3 3s-1 3-3 3H27c-2 0-3-1-3-3s1-3 3-3z" fill="#ffc67a" />
      <path d="M28 97h44c0 14-7 23-16 23H44c-9 0-16-9-16-23z" fill="#e58a22" />
      <path d="M33 99c1 9 4 15 8 18" fill="none" stroke="#ffcf8a" strokeWidth="2.4" strokeLinecap="round" />
    </>
  );
}

export default function OccasionScene({ id, active, className = '' }) {
  const Scene = SCENES[id];
  const [top, bottom] = SKY[id] || SKY.eid;
  return (
    <svg viewBox="0 0 100 120" aria-hidden="true" className={className}>
      <defs>
        <clipPath id={`arch-${id}`}>
          <path d={ARCH} />
        </clipPath>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#arch-${id})`}>
        <rect width="100" height="120" fill={`url(#sky-${id})`} />
        {Scene && <Scene />}
        <Pot />
      </g>
      <path
        d={ARCH}
        fill="none"
        strokeWidth={active ? 4 : 2.4}
        strokeLinejoin="round"
        className={active ? 'stroke-saffron' : 'stroke-[#d9b27c] dark:stroke-[#8a6a3f]'}
      />
    </svg>
  );
}
