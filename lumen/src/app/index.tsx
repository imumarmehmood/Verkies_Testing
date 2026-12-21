import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { PrimaryButton, Text, useScreenTop } from '../components/ui';
import { colors, glow } from '../theme';

const enterApp = () => router.replace('/home');

export default function WelcomeScreen() {
  const top = useScreenTop();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: top + 4, paddingBottom: Math.max(insets.bottom, 20) + 6 }]}>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <LogoMark />
          <Text style={styles.brandName}>Lumen</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={enterApp} hitSlop={12} style={styles.skip}>
          {({ pressed }) => <Text style={[styles.skipLabel, pressed && { opacity: 0.6 }]}>Skip</Text>}
        </Pressable>
      </View>

      <View style={styles.hero}>
        <HeroRings />
      </View>

      <View style={styles.copy}>
        <Text style={styles.headline} accessibilityRole="header">
          Small habits.{'\n'}
          <Text style={styles.headlineAccent}>Bright streaks.</Text>
        </Text>
        <Text style={styles.lede}>
          Track your focus, routines and streaks in one calm place. Two minutes a day is all it takes.
        </Text>
      </View>

      <View style={styles.dots} accessibilityLabel="Page 1 of 3">
        <View style={[styles.dot, styles.dotActive]} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </View>

      <View style={styles.actions}>
        <PrimaryButton label="Get Started" onPress={enterApp} />
        <Text style={styles.signIn}>
          Already have an account?{' '}
          <Text style={styles.signInLink} onPress={enterApp} accessibilityRole="link">
            Sign in
          </Text>
        </Text>
      </View>
    </View>
  );
}

function LogoMark() {
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={9} fill="none" stroke={colors.border} strokeWidth={2.4} />
      <Path d="M12 3a9 9 0 0 1 9 9" fill="none" stroke={colors.cyan} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={12} cy={12} r={3} fill={colors.cyan} />
    </Svg>
  );
}

/** The concentric neon rings illustration from the welcome screen. */
function HeroRings() {
  const arc = (r: number, w: number, color: string, dash: string) => (
    <G rotation={-90} origin="140, 140">
      <Circle cx={140} cy={140} r={r} fill="none" stroke={color} strokeWidth={w + 14} strokeOpacity={0.06} strokeLinecap="round" strokeDasharray={dash} />
      <Circle cx={140} cy={140} r={r} fill="none" stroke={color} strokeWidth={w + 6} strokeOpacity={0.16} strokeLinecap="round" strokeDasharray={dash} />
      <Circle cx={140} cy={140} r={r} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
    </G>
  );
  const spark = (cx: number, cy: number, r: number, color: string) => (
    <>
      <Circle cx={cx} cy={cy} r={r * 2.4} fill={color} fillOpacity={0.18} />
      <Circle cx={cx} cy={cy} r={r} fill={color} />
    </>
  );

  return (
    <View style={styles.heroBox} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={300} height={300} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={colors.cyan} stopOpacity={0.16} />
            <Stop offset="0.64" stopColor={colors.pink} stopOpacity={0.06} />
            <Stop offset="1" stopColor={colors.bg} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={150} cy={150} r={150} fill="url(#halo)" />
      </Svg>
      <Svg width={280} height={280} viewBox="0 0 280 280">
        <Circle cx={140} cy={140} r={132} fill="none" stroke={colors.border} strokeWidth={1} />
        <Circle cx={140} cy={140} r={108} fill="none" stroke={colors.surface} strokeWidth={12} />
        {arc(108, 12, colors.cyan, '502 679')}
        <Circle cx={140} cy={140} r={80} fill="none" stroke={colors.surface} strokeWidth={10} />
        {arc(80, 10, colors.pink, '276 503')}
        <Circle cx={140} cy={140} r={54} fill="none" stroke={colors.border} strokeWidth={1} strokeDasharray="2 6" />
        <Circle cx={140} cy={140} r={30} fill={colors.surface} stroke={colors.border} strokeWidth={1} />
        <Path d="M128 140l8 8 16-17" fill="none" stroke={colors.cyan} strokeOpacity={0.25} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <Path d="M128 140l8 8 16-17" fill="none" stroke={colors.cyan} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        {spark(233, 47, 4, colors.cyan)}
        {spark(16, 95, 3, colors.pink)}
        <Circle cx={196} cy={259} r={2.5} fill={colors.muted} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: 24 },
  topBar: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandName: { fontSize: 19, fontWeight: '700', letterSpacing: -0.3 },
  skip: { paddingVertical: 12, paddingLeft: 12 },
  skipLabel: { fontSize: 15, fontWeight: '500', color: colors.muted },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 300 },
  heroBox: { width: 300, height: 300, alignItems: 'center', justifyContent: 'center' },
  copy: { gap: 14 },
  headline: { fontSize: 40, lineHeight: 44, fontWeight: '800', letterSpacing: -1 },
  headlineAccent: {
    color: colors.cyan,
    textShadowColor: 'rgba(0,245,212,0.45)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  lede: { fontSize: 17, lineHeight: 24, color: colors.textSoft },
  dots: { flexDirection: 'row', gap: 6, marginTop: 28, marginBottom: 24 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { width: 22, backgroundColor: colors.cyan, boxShadow: glow.dot },
  actions: { gap: 14 },
  signIn: { textAlign: 'center', fontSize: 15, color: colors.muted },
  signInLink: { color: colors.text, fontWeight: '600' },
});
