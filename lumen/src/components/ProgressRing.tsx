import Svg, { Circle, G } from 'react-native-svg';

import { colors } from '../theme';

type Props = {
  size: number;
  strokeWidth: number;
  /** 0–1 */
  progress: number;
  color: string;
  trackColor?: string;
  /** Soft neon halo around the arc. */
  glow?: boolean;
  /** Extra space around the ring so the glow isn't clipped. */
  bleed?: number;
  /** Dotted tick marks drawn on the track, beneath the arc. */
  ticks?: string;
  accessibilityLabel?: string;
};

/** A circular progress arc starting at 12 o'clock, with an optional neon glow. */
export function ProgressRing({
  size,
  strokeWidth,
  progress,
  color,
  trackColor = colors.surface,
  glow = false,
  bleed = 0,
  ticks,
  accessibilityLabel,
}: Props) {
  const box = size + bleed * 2;
  const c = box / 2;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const dash = `${circumference * Math.min(Math.max(progress, 0), 1)} ${circumference}`;
  const arc = { cx: c, cy: c, r, fill: 'none', stroke: color, strokeLinecap: 'round' as const, strokeDasharray: dash };

  return (
    <Svg
      width={box}
      height={box}
      style={bleed ? { margin: -bleed } : undefined}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={accessibilityLabel ? 'image' : undefined}
    >
      <Circle cx={c} cy={c} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
      {ticks ? <Circle cx={c} cy={c} r={r} fill="none" stroke={colors.border} strokeWidth={1} strokeDasharray={ticks} /> : null}
      <G rotation={-90} origin={`${c}, ${c}`}>
        {glow ? (
          <>
            <Circle {...arc} strokeWidth={strokeWidth + 14} strokeOpacity={0.06} />
            <Circle {...arc} strokeWidth={strokeWidth + 7} strokeOpacity={0.14} />
          </>
        ) : null}
        <Circle {...arc} strokeWidth={strokeWidth} />
      </G>
    </Svg>
  );
}
