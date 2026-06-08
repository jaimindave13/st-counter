import React from 'react';
import Svg, { Path } from 'react-native-svg';

type P = { size?: number; color: string };

export const HomeIcon = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 11l9-8 9 8" /><Path d="M5 10v10a1 1 0 001 1h4v-6h4v6h4a1 1 0 001-1V10" />
  </Svg>
);

export const BoxIcon = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M21 8l-9-5-9 5 9 5 9-5z" /><Path d="M3 8v8l9 5 9-5V8" /><Path d="M12 13v8" />
  </Svg>
);

export const ShieldIcon = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6l8-3z" />
  </Svg>
);

export const MenuIcon = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 7h16M4 12h16M4 17h16" />
  </Svg>
);

export const PlusIcon = ({ size = 22, color }: P) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);
