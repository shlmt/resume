import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

const W = 1920, H = 1080, TAU = Math.PI * 2;
const MAIN = '#7CFFB2';
type Lane = {color: string; y: number; amp: number; ph: number; k: number; branch: number; w: number};
// Lanes: base y, splitting amplitude (offset from main), phase of the breathing
const LANES: Lane[] = [
  {color: MAIN, y: 600, amp: 0, ph: 0, k: 1, branch: 0, w: 3},
  {color: '#8B7CFF', y: 600, amp: -230, ph: 0.0, k: 1, branch: 1, w: 2.5},
  {color: '#FF6B9A', y: 600, amp: 250, ph: 0.33, k: 1, branch: 1, w: 2.5},
  {color: '#FFD166', y: 600, amp: -430, ph: 0.55, k: 2, branch: 1, w: 2},
  {color: '#5CE1FF', y: 600, amp: 420, ph: 0.8, k: 2, branch: 1, w: 2},
  {color: '#8B7CFF', y: 600, amp: 110, ph: 0.15, k: 3, branch: 1, w: 2},
];

// y-offset of lane at normalized x (0..1) and loop phase t (0..1). Periodic in t.
const laneY = (l: Lane, x: number, t: number) => {
  if (l.branch === 0) {
    return l.y + 26 * Math.sin(TAU * (x * 1.5 + t)) + 14 * Math.sin(TAU * (x * 3 - 2 * t));
  }
  // splits & merges: smooth bump envelope that travels with time (wraps seamlessly)
  const u = (x * l.k + 0.5 * l.ph - t * l.k) ;
  const env = Math.pow(Math.max(0, 0.5 - 0.5 * Math.cos(TAU * (u - Math.floor(u)))), 1.2);
  const breathe = 0.85 + 0.15 * Math.sin(TAU * (t + l.ph));
  const main = laneY(LANES[0], x, t);
  return main + l.amp * env * breathe * (0.55 + 0.45 * Math.sin(TAU * (x * 0.5 + l.ph)) ** 2 + 0.0);
};

const pathFor = (l: Lane, t: number) => {
  const N = 80; let d = '';
  for (let i = 0; i <= N; i++) {
    const x = i / N; const px = -40 + x * (W + 80);
    d += `${i ? 'L' : 'M'}${px.toFixed(1)} ${laneY(l, x, t).toFixed(1)} `;
  }
  return d;
};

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
          const d = pathFor(l, t);
          const op = i === 0 ? 0.75 : 0.6;
          return (
            <g key={i} opacity={op * 0.9}>
              <path d={d} stroke={l.color} strokeWidth={l.w * 4} fill="none" filter="url(#blur)" opacity={0.35} />
              <path d={d} stroke={l.color} strokeWidth={l.w} fill="none" strokeLinecap="round" opacity={0.8} />
            </g>
          );
        })}
        {LANES.map((l, i) => {
          // nodes: travel along x with integer loops
          const count = i === 0 ? 5 : 3;
          return Array.from({length: count}).map((_, n) => {
            const speed = 1; // exactly one lane-length per loop => seamless
            const x = (((n / count + i * 0.13 + t * speed) % 1) + 1) % 1;
            const px = -40 + x * (W + 80), py = laneY(l, x, t);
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
              return {px: -40 + x * (W + 80), py: laneY(l, x, t), s};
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
