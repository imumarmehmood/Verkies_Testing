import Svg, { Circle, Path } from 'react-native-svg';

export type IconName =
  | 'bell'
  | 'clock'
  | 'flame'
  | 'target'
  | 'book'
  | 'moon'
  | 'sun'
  | 'home'
  | 'activity'
  | 'plus'
  | 'checklist'
  | 'user'
  | 'share'
  | 'trendUp'
  | 'check'
  | 'chevronRight'
  | 'headphones'
  | 'report'
  | 'heart'
  | 'shield';

type Props = {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
};

/** Stroke icons drawn with the same 24×24 paths used in the design. */
export function Icon({ name, size = 24, color, strokeWidth = 2 }: Props) {
  const common = {
    fill: 'none',
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden importantForAccessibility="no">
      {renderGlyph(name, common)}
    </Svg>
  );
}

function renderGlyph(name: IconName, p: Record<string, unknown>) {
  switch (name) {
    case 'bell':
      return (
        <>
          <Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" {...p} />
          <Path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" {...p} />
        </>
      );
    case 'clock':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Path d="M12 7v5l3 2" {...p} />
        </>
      );
    case 'flame':
      return (
        <Path
          d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3 0 1.38 1.12 2.5 2.5 2.5z"
          {...p}
        />
      );
    case 'target':
      return (
        <>
          <Circle cx={12} cy={12} r={9} {...p} />
          <Circle cx={12} cy={12} r={5} {...p} />
          <Circle cx={12} cy={12} r={1} {...p} />
        </>
      );
    case 'book':
      return (
        <>
          <Path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" {...p} />
          <Path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" {...p} />
        </>
      );
    case 'moon':
      return <Path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" {...p} />;
    case 'sun':
      return (
        <>
          <Circle cx={12} cy={12} r={4} {...p} />
          <Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" {...p} />
        </>
      );
    case 'home':
      return (
        <>
          <Path d="M3 10.5 12 3l9 7.5" {...p} />
          <Path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" {...p} />
        </>
      );
    case 'activity':
      return <Path d="M22 12h-4l-3 9L9 3l-3 9H2" {...p} />;
    case 'plus':
      return <Path d="M12 5v14M5 12h14" {...p} />;
    case 'checklist':
      return (
        <>
          <Path d="m3 17 2 2 4-4" {...p} />
          <Path d="m3 7 2 2 4-4" {...p} />
          <Path d="M13 6h8M13 12h8M13 18h8" {...p} />
        </>
      );
    case 'user':
      return (
        <>
          <Circle cx={12} cy={8} r={4} {...p} />
          <Path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" {...p} />
        </>
      );
    case 'share':
      return (
        <>
          <Path d="M12 3v12M7 8l5-5 5 5" {...p} />
          <Path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" {...p} />
        </>
      );
    case 'trendUp':
      return (
        <>
          <Path d="m3 17 6-6 4 4 8-8" {...p} />
          <Path d="M14 7h7v7" {...p} />
        </>
      );
    case 'check':
      return <Path d="M20 6 9 17l-5-5" {...p} />;
    case 'chevronRight':
      return <Path d="m9 6 6 6-6 6" {...p} />;
    case 'headphones':
      return (
        <>
          <Path d="M3 14v-2a9 9 0 0 1 18 0v2" {...p} />
          <Path d="M21 16a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2zM3 16a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2z" {...p} />
        </>
      );
    case 'report':
      return (
        <>
          <Path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" {...p} />
          <Path d="M14 3v6h6M8 13h8M8 17h5" {...p} />
        </>
      );
    case 'heart':
      return (
        <Path
          d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"
          {...p}
        />
      );
    case 'shield':
      return <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" {...p} />;
  }
}
