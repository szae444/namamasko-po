import { useId } from 'react';

type Point = { x: number; y: number };

const INK = 'var(--ink)';
const OFFWHITE = 'var(--offwhite)';
const CRIMSON = 'var(--crimson)';
const TANGERINE = 'var(--tangerine)';
const MUSTARD = 'var(--mustard)';
const PINE = 'var(--pine)';
const COBALT = 'var(--cobalt)';
const SKY = 'var(--sky)';
const PARCHMENT = 'var(--parchment)';
const ROSE = 'var(--rose)';

function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}

function starPoints(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  count = 5,
  rotation = -Math.PI / 2,
): Point[] {
  const points: Point[] = [];
  for (let i = 0; i < count * 2; i += 1) {
    const angle = rotation + (i * Math.PI) / count;
    const radius = i % 2 === 0 ? outer : inner;
    points.push({ x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius });
  }
  return points;
}

function toPath(points: Point[]): string {
  return `${points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')} Z`;
}

function starPath(cx: number, cy: number, outer: number, inner: number, count = 5, rotation = -Math.PI / 2): string {
  return toPath(starPoints(cx, cy, outer, inner, count, rotation));
}

function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

export function StarMark({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path d={starPath(12, 12.6, 10.5, 4.5)} fill="currentColor" />
    </svg>
  );
}

export function SparkMark({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M12 1.5c.7 5.9 3.6 8.8 9.5 9.5-5.9.7-8.8 3.6-9.5 9.5-.7-5.9-3.6-8.8-9.5-9.5 5.9-.7 8.8-3.6 9.5-9.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CharmStar({ className }: { className?: string }) {
  const clipId = useSvgId('charm');
  const points = starPoints(24, 24, 21, 9);
  const path = toPath(points);
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
      </defs>
      <path d={path} fill="#B9B6AE" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="24" height="48" fill="#F6F3EC" />
        <rect x="24" y="0" width="24" height="48" fill="#8D8A83" opacity="0.55" />
        <path d="M24 3 L24 45" stroke={INK} strokeWidth="1" opacity="0.35" />
      </g>
      <path d={path} fill="none" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function ParolMark({ className }: { className?: string }) {
  const cx = 60;
  const cy = 44;
  const outer = 35;
  const inner = 14.5;
  const points = starPoints(cx, cy, outer, inner);
  const triangles = points
    .filter((_, index) => index % 2 === 0)
    .map((tip, index) => {
      const left = points[(index * 2 - 1 + points.length) % points.length];
      const right = points[(index * 2 + 1) % points.length];
      return {
        path: `M${cx} ${cy} L${left.x.toFixed(1)} ${left.y.toFixed(1)} L${tip.x.toFixed(1)} ${tip.y.toFixed(1)} L${right.x.toFixed(1)} ${right.y.toFixed(1)} Z`,
        fill: [CRIMSON, TANGERINE, MUSTARD, PINE, TANGERINE][index],
      };
    });

  return (
    <svg className={className} viewBox="0 0 120 134" aria-hidden="true" focusable="false">
      <path
        d="M34 68 C32 84 22 94 18 106 L25 109 C28 97 38 86 42 70 Z"
        fill={TANGERINE}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M78 70 C82 86 92 97 95 109 L102 106 C98 94 88 84 86 68 Z"
        fill={PINE}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M56 66 C54 88 64 104 58 121 L64 121 C70 104 62 88 64 66 Z"
        fill={CRIMSON}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="112" r="5.6" fill={TANGERINE} stroke={INK} strokeWidth="2.4" />
      <circle cx="60" cy="124" r="5.6" fill={CRIMSON} stroke={INK} strokeWidth="2.4" />
      <circle cx="99" cy="112" r="5.6" fill={PINE} stroke={INK} strokeWidth="2.4" />
      {triangles.map((triangle, index) => (
        <path
          key={index}
          d={triangle.path}
          fill={triangle.fill}
          stroke={INK}
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
      ))}
      <path
        d={starPath(cx, cy, 18.5, 7.8)}
        fill={OFFWHITE}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx={cx} cy={cy} r="5.4" fill={CRIMSON} stroke={INK} strokeWidth="2.2" />
      <circle cx={cx} cy={cy} r="1.6" fill={OFFWHITE} />
    </svg>
  );
}

export function ParolPrint({ className, label }: { className?: string; label?: string }) {
  const grainId = useSvgId('parol-grain');
  const cx = 200;
  const cy = 170;
  const outer = 152;
  const inner = 63;
  const points = starPoints(cx, cy, outer, inner);
  const outerPath = toPath(points);
  const palette = [CRIMSON, TANGERINE, MUSTARD, PINE, TANGERINE];
  const triangles = points
    .filter((_, index) => index % 2 === 0)
    .map((tip, index) => {
      const left = points[(index * 2 - 1 + points.length) % points.length];
      const right = points[(index * 2 + 1) % points.length];
      const sheen = [
        { x: cx, y: cy },
        lerpPoint({ x: cx, y: cy }, left, 0.7),
        lerpPoint({ x: cx, y: cy }, tip, 0.88),
        lerpPoint({ x: cx, y: cy }, right, 0.7),
      ];
      return {
        tip,
        path: `M${cx} ${cy} L${left.x.toFixed(1)} ${left.y.toFixed(1)} L${tip.x.toFixed(1)} ${tip.y.toFixed(1)} L${right.x.toFixed(1)} ${right.y.toFixed(1)} Z`,
        sheen: toPath(sheen),
        fill: palette[index],
      };
    });
  const innerPoints = starPoints(cx, cy, 78, 34, 5, -Math.PI / 2 + Math.PI / 5);

  return (
    <svg
      className={className}
      viewBox="0 0 400 400"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <filter id={grainId} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0.1  0 0 0 0 0.09  0 0 0 0 0.08  0 0 0 0.6 0"
          />
        </filter>
        <clipPath id={`${grainId}-frame`}>
          <rect width="400" height="400" />
        </clipPath>
      </defs>

      <rect width="400" height="400" fill={PARCHMENT} />
      <circle cx="200" cy="176" r="176" fill={SKY} opacity="0.52" />

      <g opacity="0.9">
        <path d="M58 58c1.6 11.8 5.2 15.4 17 17-11.8 1.6-15.4 5.2-17 17-1.6-11.8-5.2-15.4-17-17 11.8-1.6 15.4-5.2 17-17Z" fill={COBALT} />
        <path d="M344 42c1.2 8.8 3.9 11.5 12.7 12.7-8.8 1.2-11.5 3.9-12.7 12.7-1.2-8.8-3.9-11.5-12.7-12.7 8.8-1.2 11.5-3.9 12.7-12.7Z" fill={MUSTARD} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M352 304c1.1 8 3.5 10.4 11.5 11.5-8 1.1-10.4 3.5-11.5 11.5-1.1-8-3.5-10.4-11.5-11.5 8-1.1 10.4-3.5 11.5-11.5Z" fill={CRIMSON} />
        <path d="M44 296c1 7.2 3.2 9.4 10.4 10.4-7.2 1-9.4 3.2-10.4 10.4-1-7.2-3.2-9.4-10.4-10.4 7.2-1 9.4-3.2 10.4-10.4Z" fill={PINE} />
        <circle cx="320" cy="86" r="5" fill={PINE} />
        <circle cx="78" cy="112" r="4.5" fill={CRIMSON} />
        <circle cx="351" cy="246" r="4" fill={MUSTARD} stroke={INK} strokeWidth="2.2" />
        <circle cx="52" cy="244" r="4" fill={COBALT} />
        <circle cx="286" cy="364" r="4.5" fill={MUSTARD} stroke={INK} strokeWidth="2.2" />
        <circle cx="112" cy="360" r="4.5" fill={COBALT} />
      </g>

      <g>
        <path
          d="M102 286 C94 314 74 330 64 352 L80 358 C88 338 108 322 118 290 Z"
          fill={TANGERINE}
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M282 288 C292 316 310 330 322 352 L338 348 C326 326 306 312 298 286 Z"
          fill={PINE}
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <path
          d="M191 234 C184 282 212 318 192 368 L208 372 C226 320 200 282 209 236 Z"
          fill={CRIMSON}
          stroke={INK}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <g stroke={INK} strokeWidth="3.8" strokeLinecap="round">
          <path d="M66 378l-6 12M74 380l-2 14M82 376l5 11" />
          <path d="M195 388l-4 9M200 392l1 7M205 388l4 9" />
          <path d="M318 378l6 12M326 376l4 13M334 372l7 10" />
        </g>
        <circle cx="70" cy="368" r="13" fill={TANGERINE} stroke={INK} strokeWidth="4" />
        <circle cx="200" cy="382" r="13" fill={CRIMSON} stroke={INK} strokeWidth="4" />
        <circle cx="328" cy="366" r="13" fill={PINE} stroke={INK} strokeWidth="4" />
        <path d="M64 364c3-4 9-5 13-2" fill="none" stroke={OFFWHITE} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M194 378c3-4 9-5 13-2" fill="none" stroke={OFFWHITE} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M322 362c3-4 9-5 13-2" fill="none" stroke={OFFWHITE} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </g>

      <path d={outerPath} transform="translate(8 9)" fill={COBALT} opacity="0.34" />

      {triangles.map((triangle, index) => (
        <g key={index}>
          <path d={triangle.path} fill={triangle.fill} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d={triangle.sheen} fill={OFFWHITE} opacity="0.19" />
        </g>
      ))}

      <g stroke={INK} strokeWidth="2.6" opacity="0.5" fill="none">
        {points
          .filter((_, index) => index % 2 === 0)
          .map((tip, index) => (
            <line key={`tip-${index}`} x1={cx} y1={cy} x2={tip.x} y2={tip.y} />
          ))}
        {points
          .filter((_, index) => index % 2 === 1)
          .map((vertex, index) => (
            <line key={`vertex-${index}`} x1={cx} y1={cy} x2={vertex.x} y2={vertex.y} />
          ))}
      </g>

      <path d={outerPath} fill="none" stroke={INK} strokeWidth="5" strokeLinejoin="round" />

      {innerPoints
        .filter((_, index) => index % 2 === 0)
        .map((tip, index) => (
          <line
            key={`inner-rib-${index}`}
            x1={cx}
            y1={cy}
            x2={tip.x}
            y2={tip.y}
            stroke={INK}
            strokeWidth="2.4"
            opacity="0.35"
          />
        ))}

      <path
        d={toPath(innerPoints)}
        fill={OFFWHITE}
        stroke={INK}
        strokeWidth="4.6"
        strokeLinejoin="round"
      />

      <g stroke={INK} strokeLinejoin="round">
        <circle cx={cx} cy={cy} r="39" fill={CRIMSON} strokeWidth="4.4" />
        <circle cx={cx} cy={cy} r="25" fill={MUSTARD} strokeWidth="3.6" />
        <circle cx={cx} cy={cy} r="12" fill={OFFWHITE} strokeWidth="3.6" />
        <circle cx={cx} cy={cy} r="4.4" fill={INK} strokeWidth="0" />
      </g>
      <g fill={OFFWHITE}>
        {Array.from({ length: 8 }).map((_, index) => {
          const angle = (index * Math.PI) / 4 + Math.PI / 8;
          return (
            <circle
              key={index}
              cx={cx + Math.cos(angle) * 32}
              cy={cy + Math.sin(angle) * 32}
              r="2.2"
            />
          );
        })}
      </g>

      <rect
        width="400"
        height="400"
        filter={`url(#${grainId})`}
        clipPath={`url(#${grainId}-frame)`}
        opacity="0.5"
        style={{ mixBlendMode: 'multiply' }}
      />
      <rect x="10" y="10" width="380" height="380" fill="none" stroke={INK} strokeWidth="2" opacity="0.16" />
    </svg>
  );
}

export function BellMark({ className, label }: { className?: string; label?: string }) {
  const uid = useSvgId('bell');
  const brassId = `${uid}-brass`;
  const roseId = `${uid}-rose`;
  return (
    <svg
      className={className}
      viewBox="0 0 120 136"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id={brassId} cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#FFE7B0" />
          <stop offset="34%" stopColor="#EAB65C" />
          <stop offset="72%" stopColor="#B47B2D" />
          <stop offset="100%" stopColor="#7A511C" />
        </radialGradient>
        <linearGradient id={roseId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F2ACC0" />
          <stop offset="55%" stopColor="#DD7F9C" />
          <stop offset="100%" stopColor="#B24E6E" />
        </linearGradient>
      </defs>

      <path
        d="M42 42 C34 32 26 28 14 30 C20 38 22 46 28 56 C34 54 38 50 42 42 Z"
        fill={PINE}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M78 42 C86 32 94 28 106 30 C100 38 98 46 92 56 C86 54 82 50 78 42 Z"
        fill={PINE}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M24 36 C30 40 34 46 37 52" fill="none" stroke={OFFWHITE} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <path d="M96 36 C90 40 86 46 83 52" fill="none" stroke={OFFWHITE} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />

      <path
        d="M52 28 C46 42 42 52 34 64 L46 61 L50 73 C56 56 60 44 64 30 Z"
        fill={`url(#${roseId})`}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M68 28 C74 42 78 52 86 64 L74 61 L70 73 C64 56 60 44 56 30 Z"
        fill={`url(#${roseId})`}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M55 34 C51 44 47 52 42 59" fill="none" stroke={OFFWHITE} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <path d="M65 34 C69 44 73 52 78 59" fill="none" stroke={OFFWHITE} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />

      <path
        d="M53 27 C51 11 69 11 67 27"
        fill="none"
        stroke={INK}
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d="M53 27 C51 11 69 11 67 27"
        fill="none"
        stroke="#D9A348"
        strokeWidth="4.4"
        strokeLinecap="round"
      />

      <circle cx="60" cy="74" r="38" fill={`url(#${brassId})`} stroke={INK} strokeWidth="3.2" />
      <path
        d="M27 77 C40 86 80 86 93 77"
        fill="none"
        stroke={INK}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <circle cx="27" cy="77" r="3.6" fill={INK} />
      <circle cx="93" cy="77" r="3.6" fill={INK} />
      <path
        d="M34 65 C36 48 48 39 63 39"
        fill="none"
        stroke={OFFWHITE}
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.62"
      />
      <path
        d="M72 100 C86 94 95 82 97 68"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.25"
      />
      <circle cx="92" cy="52" r="3" fill={OFFWHITE} opacity="0.8" />

      <path
        d="M58 28 C40 14 25 20 28 35 C31 46 48 40 58 28 Z"
        fill={`url(#${roseId})`}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M62 28 C80 14 95 20 92 35 C89 46 72 40 62 28 Z"
        fill={`url(#${roseId})`}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M55 27 C45 21 37 22 34 28" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <path d="M65 27 C75 21 83 22 86 28" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
      <rect x="53" y="21" width="14" height="15" rx="5.5" fill="#E58DA8" stroke={INK} strokeWidth="2.6" />
      <path d="M56 25 C59 23 62 23 64 25" fill="none" stroke={OFFWHITE} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
    </svg>
  );
}

export function StampGlyph({ type, className }: { type: 'parol' | 'bell' | 'holly' | 'star'; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {type === 'star' && <path d={starPath(24, 24, 18.5, 7.8)} fill="currentColor" stroke="currentColor" />}
      {type === 'parol' && (
        <>
          <path d={starPath(24, 20, 14, 6)} />
          <circle cx="24" cy="20" r="4.2" fill="currentColor" stroke="none" />
          <path d="M17 35c-1 4-2 5-3 8M24 34c-1 4 1 6 0 9M31 35c1 4 2 5 3 8" />
        </>
      )}
      {type === 'bell' && (
        <>
          <circle cx="24" cy="24" r="11.5" />
          <path d="M13 24c4 4.6 18 4.6 22 0" />
          <path d="M21 12.5c-1-6 7-6 6 0" />
          <path d="M24 13c-8-6-14-3-12 3 2 4 8 1 12-3Z" />
          <path d="M24 13c8-6 14-3 12 3-2 4-8 1-12-3Z" />
          <path d="M21 14c-3 4-5 6-6 9M27 14c3 4 5 6 6 9" />
        </>
      )}
      {type === 'holly' && (
        <>
          <g transform="rotate(-42 24 27)">
            <path d="M24 27C17 21 16 12 24 5c8 7 7 16 0 22Z" />
            <path d="M24 26V11" />
          </g>
          <g transform="rotate(42 24 27)">
            <path d="M24 27C17 21 16 12 24 5c8 7 7 16 0 22Z" />
            <path d="M24 26V11" />
          </g>
          <g>
            <path d="M24 28C17 24 16 16 24 11c8 5 7 13 0 17Z" />
            <path d="M24 27V16" />
          </g>
          <circle cx="19" cy="32" r="3.2" fill="currentColor" stroke="none" />
          <circle cx="29" cy="32" r="3.2" fill="currentColor" stroke="none" />
          <circle cx="24" cy="37" r="3.2" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

export function Paperclip({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 96" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M30 20v48c0 10-14 10-14 0V14c0-7 20-7 20 2v56c0 14-27 14-27 0V26"
        stroke="#3A3934"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M30 20v48c0 10-14 10-14 0V14c0-7 20-7 20 2v56c0 14-27 14-27 0V26"
        stroke="#CFCBC1"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M27 18v48c0 6-8 6-8 0V15"
        stroke="#F6F3EC"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}

export function ScribbleArrow({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 96 54" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M6 8c17 0 31 7 38 20 4 8 3 16-4 18-8 2-11-8-2-15 12-9 31-9 48-5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M74 15l14 11-16 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function EnvelopeDoodle({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 104" fill="none" aria-hidden="true" focusable="false">
      <rect x="12" y="18" width="116" height="74" rx="4" fill={OFFWHITE} stroke={INK} strokeWidth="3" />
      <path d="M14 22l56 40 56-40" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M16 90l38-32M124 90L86 58" stroke={INK} strokeWidth="2.4" strokeLinecap="round" opacity="0.55" />
      <circle cx="104" cy="32" r="10" fill={ROSE} stroke={INK} strokeWidth="2.6" />
      <path d={starPath(104, 32, 6.6, 2.8)} fill={CRIMSON} stroke={INK} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M24 8c5-4 9-4 14 0M100 8c5-4 9-4 14 0" stroke={MUSTARD} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
