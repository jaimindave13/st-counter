import React from 'react';
import Svg, { Rect, Line } from 'react-native-svg';

type Props = { size?: number; color: string };

/**
 * Car-battery glyph. Single-colour design with opacity layering for depth:
 *   • two prominent terminal posts on top
 *   • body with stroke + faint fill
 *   • top cap-seam line (suggests the cap moulding on real lead-acid cells)
 *   • centred brand-label strip (the rectangular sticker on real batteries)
 * Scales cleanly from ~24px (dashboard) to ~48px (product rows).
 */
export function BatteryGlyph({ size = 42, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      {/* Terminals */}
      <Rect x={12} y={6} width={6} height={5} rx={1.5}
        fill={color} fillOpacity={0.85} />
      <Rect x={30} y={6} width={6} height={5} rx={1.5}
        fill={color} fillOpacity={0.85} />

      {/* Body */}
      <Rect x={5} y={11} width={38} height={32} rx={3.5}
        stroke={color} strokeWidth={1.8}
        fill={color} fillOpacity={0.10} />

      {/* Cap seam — separates the cap moulding from the main cell body */}
      <Line x1={6} y1={18} x2={42} y2={18}
        stroke={color} strokeOpacity={0.4} strokeWidth={1} />

      {/* Brand-label strip */}
      <Rect x={11} y={26} width={26} height={9} rx={1.2}
        stroke={color} strokeOpacity={0.55} strokeWidth={1.2}
        fill={color} fillOpacity={0.18} />
    </Svg>
  );
}
