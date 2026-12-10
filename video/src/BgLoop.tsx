import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

const W = 1920, H = 1080, TAU = Math.PI * 2;
const MAIN = '#7CFFB2';
type Lane = {color: string; w: number; y: number; a1: number; a2: number; f1: number; f2: number; ph: number; dx: number};
const NP = 6; // control points per lane
// Each lane: base y, two sine amplitudes with integer frequencies, phase seed, x wobble
const LANES: Lane[] = [
  {color: MAIN, w: 3, y: 560, a1: 230, a2: 120, f1: 1, f2: 2, ph: 0.0, dx: 110},
  {color: '#8B7CFF', w: 2.5, y: 420, a1: 260, a2: 110, f1: 1, f2: 3, ph: 0.17, dx: 130},
  {color: '#FF6B9A', w: 2.5, y: 700, a1: 250, a2: 130, f1: 2, f2: 1, ph: 0.41, dx: 120},
  {color: '#FFD166', w: 2, y: 300, a1: 200, a2: 100, f1: 1, f2: 2, ph: 0.63, dx: 100},
  {color: '#5CE1FF', w: 2, y: 800, a1: 220, a2: 110, f1: 2, f2: 3, ph: 0.82, dx: 120},
  {color: '#8B7CFF', w: 2, y: 600, a1: 280, a2: 90, f1: 1, f2: 1, ph: 0.29, dx: 140},
];

const ctrl = (l: Lane, i: number, t: number): [number, number] => {
  const q = i / (NP - 1);
  const x = -160 + q * (W + 320) + l.dx * Math.sin(TAU * (t * l.f2 + l.ph * 3 + i * 0.37));
  const y = l.y
    + l.a1 * Math.sin(TAU * (t * l.f1 + l.ph + i * 0.19))
    + l.a2 * Math.sin(TAU * (t * l.f2 + l.ph * 2 + i * 0.43 + 0.3));
  return [x, y];
};

// Catmull-Rom point at parameter s in [0,1] along the lane at loop phase t (periodic in t)
const pointAt = (l: Lane, s: number, t: number): [number, number] => {
  const pts = Array.from({length: NP}, (_, i) => ctrl(l, i, t));
  const f = Math.min(Math.max(s, 0), 0.99999) * (NP - 1);
  const i = Math.floor(f), u = f - i;
  const p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, NP - 1)];
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
};

const pathFor = (l: Lane, t: number) => {
  const N = 100; let d = '';
  for (let i = 0; i <= N; i++) {
    const [x, y] = pointAt(l, i / N, t);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d;
};

const ECHOES = [0, 0.012, 0.024, 0.036];
const ECHO_OP = [1, 0.35, 0.2, 0.1];

export const BgLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = frame / durationInFrames;
  const gx = (t * 48 * 2) % 48; // integer multiple of spacing over loop => seamless
  const gy = (t * 48) % 48;

  // calm zone: dim items in center-left
  const calm = (x: number, y: number) => {
    const dx = (x - 640) / 560, dy = (y - 540) / 380;
    return 1 - 0.55 * Math.exp(-(dx * dx + dy * dy));
  };

  return (
    <AbsoluteFill style={{background: '#06070c'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <radialGradient id="vg" cx="50%" cy="50%" r="75%">
            <stop offset="55%" stopColor="#0a0c16" stopOpacity="0.0" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.6" />
          </radialGradient>
          <radialGradient id="glow" cx="65%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#12162a" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#06070c" stopOpacity="0" />
          </radialGradient>
          <pattern id="dots" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform={`translate(${gx} ${gy})`}>
            <circle cx="24" cy="24" r="1.3" fill="#fff" fillOpacity="0.04" />
          </pattern>
          <filter id="blur" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="9" /></filter>
          <filter id="blurS"><feGaussianBlur stdDeviation="5" /></filter>
        </defs>
        <rect width={W} height={H} fill="url(#glow)" />
        <rect width={W} height={H} fill="url(#dots)" />
        {LANES.map((l, i) => {
          const op = i === 0 ? 0.75 : 0.6;
          return (
            <g key={i} opacity={op * 0.9}>
              {ECHOES.map((e, k) => {
                const d = pathFor(l, t - e);
                return (
                  <g key={k} opacity={ECHO_OP[k]}>
                    {k === 0 && <path d={d} stroke={l.color} strokeWidth={l.w * 4} fill="none" filter="url(#blur)" opacity={0.3} />}
                    <path d={d} stroke={l.color} strokeWidth={l.w} fill="none" strokeLinecap="round" opacity={0.8} />
                  </g>
                );
              })}
            </g>
          );
        })}
        {LANES.map((l, i) => {
          // nodes: travel along x with integer loops
          const count = i === 0 ? 5 : 3;
          return Array.from({length: count}).map((_, n) => {
            const speed = 1; // exactly one lane-length per loop => seamless
            const x = (((n / count + i * 0.13 + t * speed) % 1) + 1) % 1;
            const [px, py] = pointAt(l, x, t);
            const fade = Math.sin(Math.PI * x) ** 0.6;
            const pulse = 1 + 0.18 * Math.sin(TAU * (t * 2 + n * 0.3 + i * 0.2));
            const r = (i === 0 ? 7 : 5.5) * pulse;
            const c = calm(px, py);
            return (
              <g key={`${i}-${n}`} opacity={fade * c * 0.9}>
                <circle cx={px} cy={py} r={r * 3} fill={l.color} opacity={0.22} filter="url(#blurS)" />
                <circle cx={px} cy={py} r={r + 5} fill="none" stroke={l.color} strokeWidth={1.2} opacity={0.5} />
                <circle cx={px} cy={py} r={r} fill="#06070c" stroke={l.color} strokeWidth={2} />
                <circle cx={px} cy={py} r={r * 0.4} fill={l.color} />
              </g>
            );
          });
        })}
        {LANES.map((l, i) => {
          // packets: streaks moving faster (2 laps per loop)
          return [0, 1].map((n) => {
            const x0 = (((n * 0.5 + i * 0.21 + t * 2) % 1) + 1) % 1;
            const segs = [0, 1, 2, 3, 4, 5].map((s) => {
              const x = x0 - s * 0.006;
              if (x < 0) return null;
              const [px, py] = pointAt(l, x, t); return {px, py, s};
            }).filter(Boolean) as {px: number; py: number; s: number}[];
            const fade = Math.sin(Math.PI * x0);
            return (
              <g key={`p${i}-${n}`} opacity={fade * 0.7}>
                {segs.map((p) => (
                  <circle key={p.s} cx={p.px} cy={p.py} r={3.2 - p.s * 0.45} fill="#fff" opacity={(1 - p.s / 6) * 0.55 * calm(p.px, p.py)} />
                ))}
              </g>
            );
          });
        })}
        <rect width={W} height={H} fill="url(#vg)" />
      </svg>
    </AbsoluteFill>
  );
};
