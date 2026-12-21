import { useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { Icon, type IconName } from '../../components/Icon';
import { Card, CircleButton, Group, IconTile, Row, Screen, SectionHeader, Text, textStyles } from '../../components/ui';
import { colors, fontFamily, type Tone } from '../../theme';

type Range = '7D' | '30D' | 'All';

const SETS: Record<Range, { caption: string; total: string; delta: string; labels: string[]; vals: number[]; tip: string }> = {
  '7D': {
    caption: 'Focus time · this week',
    total: '24h 24m',
    delta: '+12% vs previous 7 days',
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    vals: [2.6, 3.4, 2.9, 4.1, 3.2, 4.9, 3.3],
    tip: '4h 54m',
  },
  '30D': {
    caption: 'Focus time · last 30 days',
    total: '93h 06m',
    delta: '+9% vs previous 30 days',
    labels: ['W47', 'W48', 'W49', 'W50', 'W51'],
    vals: [2.6, 3.0, 3.3, 3.1, 3.5],
    tip: '3h 30m/d',
  },
  All: {
    caption: 'Focus time · since July',
    total: '431h 42m',
    delta: '+143% daily average since July',
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    vals: [1.4, 2.1, 2.5, 2.8, 3.0, 3.4],
    tip: '3h 24m/d',
  },
};

const RECENT: { name: string; when: string; icon: IconName; tone: Tone; value: string; accent?: boolean; done?: boolean }[] = [
  { name: 'Deep work block', when: 'Today, 09:10', icon: 'target', tone: 'cyan', value: '90 min', accent: true },
  { name: 'Morning stretch', when: 'Today, 07:30', icon: 'sun', tone: 'pink', value: '15 min' },
  { name: 'Read 20 pages', when: 'Yesterday, 21:45', icon: 'book', tone: 'pink', value: 'Done', done: true },
];

const round = (v: number) => Math.round(v * 10) / 10;

/** Smooth line + area paths for the focus chart, in a 310×170 coordinate space. */
function buildChart(vals: number[]) {
  const n = vals.length;
  const pts = vals.map((v, i) => [round(14 + (282 * i) / (n - 1)), round(154 - v * 20)] as const);
  let line = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < n; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const dx = round((bx - ax) / 2);
    line += ` C${round(ax + dx)} ${ay} ${round(bx - dx)} ${by} ${bx} ${by}`;
  }
  const area = `${line} L${pts[n - 1][0]} 154 L${pts[0][0]} 154 Z`;
  const peak = vals.reduce((best, v, i) => (v > vals[best] ? i : best), 0);
  const [px, py] = pts[peak];
  return { line, area, peak, px, py, tipX: Math.min(Math.max(px - 30, 0), 250) };
}

export default function ActivityScreen() {
  const [range, setRange] = useState<Range>('7D');
  const set = SETS[range];
  const chart = useMemo(() => buildChart(set.vals), [set]);

  const share = () => {
    Share.share({ message: `My Lumen focus report — ${set.caption}: ${set.total} (${set.delta})` }).catch(() => {});
  };

  return (
    <Screen gap={16}>
      <View style={styles.header}>
        <Text style={textStyles.largeTitle} accessibilityRole="header">
          Activity
        </Text>
        <CircleButton label="Share report" onPress={share}>
          <Icon name="share" size={20} color={colors.text} />
        </CircleButton>
      </View>

      <View style={styles.segmented} accessibilityRole="radiogroup" accessibilityLabel="Time range">
        {(Object.keys(SETS) as Range[]).map((k) => {
          const on = k === range;
          return (
            <Pressable
              key={k}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => setRange(k)}
              style={[styles.segment, on && styles.segmentOn]}
            >
              <Text style={[styles.segmentLabel, { color: on ? colors.cyan : colors.muted }]}>{k}</Text>
            </Pressable>
          );
        })}
      </View>

      <Card style={styles.chartCard}>
        <View style={{ gap: 4 }}>
          <Text style={textStyles.caption}>{set.caption}</Text>
          <Text style={styles.total}>{set.total}</Text>
          <View style={styles.delta}>
            <Icon name="trendUp" size={14} color={colors.cyan} strokeWidth={2.6} />
            <Text style={styles.deltaText}>{set.delta}</Text>
          </View>
        </View>

        <View style={{ gap: 6 }}>
          <View
            style={styles.chartBox}
            accessible
            accessibilityRole="image"
            accessibilityLabel={`${set.caption}: ${set.total}. Peak ${set.labels[chart.peak]}, ${set.tip}`}
          >
            <Svg width="100%" height="100%" viewBox="0 0 310 170">
              <Defs>
                <LinearGradient id="actFill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={colors.cyan} stopOpacity={0.38} />
                  <Stop offset="1" stopColor={colors.cyan} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Path d="M0 34H310M0 74H310M0 114H310" stroke={colors.border} strokeWidth={1} strokeDasharray="3 5" />
              <Path d="M0 154H310" stroke={colors.border} strokeWidth={1} />
              <SvgText x={310} y={70} textAnchor="end" fill={colors.muted} fontSize={10} fontFamily={fontFamily}>
                4h
              </SvgText>
              <SvgText x={310} y={110} textAnchor="end" fill={colors.muted} fontSize={10} fontFamily={fontFamily}>
                2h
              </SvgText>
              <Path d={chart.area} fill="url(#actFill)" />
              <Path d={chart.line} fill="none" stroke={colors.cyan} strokeOpacity={0.18} strokeWidth={10} strokeLinecap="round" />
              <Path d={chart.line} fill="none" stroke={colors.cyan} strokeWidth={3} strokeLinecap="round" />
              <Path d={`M${chart.px} ${chart.py + 9} V154`} stroke={colors.cyan} strokeOpacity={0.35} strokeWidth={1} strokeDasharray="3 4" />
              <Rect x={chart.tipX} y={chart.py - 40} width={60} height={24} rx={8} fill={colors.border} />
              <SvgText
                x={chart.tipX + 30}
                y={chart.py - 24}
                textAnchor="middle"
                fill={colors.text}
                fontSize={11}
                fontWeight="600"
                fontFamily={fontFamily}
              >
                {set.tip}
              </SvgText>
              <Circle cx={chart.px} cy={chart.py} r={9} fill={colors.cyan} fillOpacity={0.2} />
              <Circle cx={chart.px} cy={chart.py} r={5} fill={colors.bg} stroke={colors.cyan} strokeWidth={3} />
            </Svg>
          </View>
          <View style={styles.axis} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {set.labels.map((t, i) => (
              <Text key={t} style={[styles.axisLabel, { color: i === chart.peak ? colors.text : colors.muted }]}>
                {t}
              </Text>
            ))}
          </View>
        </View>
      </Card>

      <View style={{ gap: 10, marginTop: 4 }}>
        <SectionHeader title="Recent" action="History" onAction={() => setRange('All')} />
        <Group>
          {RECENT.map((r, i) => (
            <Row key={r.name} height={60} divider={i > 0}>
              <IconTile icon={r.icon} tone={r.tone} />
              <View style={styles.rowText}>
                <Text style={textStyles.rowTitle}>{r.name}</Text>
                <Text style={textStyles.rowSub}>{r.when}</Text>
              </View>
              {r.done ? (
                <View style={styles.done}>
                  <Icon name="check" size={14} color={colors.cyan} strokeWidth={3} />
                  <Text style={styles.doneText}>Done</Text>
                </View>
              ) : (
                <Text style={[styles.value, r.accent && { color: colors.cyan }]}>{r.value}</Text>
              )}
            </Row>
          ))}
        </Group>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  segmented: {
    height: 36,
    padding: 3,
    gap: 3,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
  },
  segment: { flex: 1, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  segmentOn: {
    backgroundColor: colors.border,
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 0 12px rgba(0,245,212,0.18)',
  },
  segmentLabel: { fontSize: 13, fontWeight: '600' },
  chartCard: { borderRadius: 24, padding: 20, gap: 16 },
  total: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.8 },
  delta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deltaText: { fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.cyan },
  chartBox: { width: '100%', aspectRatio: 310 / 170 },
  axis: { flexDirection: 'row', justifyContent: 'space-between' },
  axisLabel: { width: 28, textAlign: 'center', fontSize: 11, lineHeight: 14, fontWeight: '500' },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  value: { fontSize: 15, fontWeight: '600' },
  done: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  doneText: { fontSize: 13, fontWeight: '600', color: colors.cyan },
});
