import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { Icon, type IconName } from '../../components/Icon';
import { ProgressRing } from '../../components/ProgressRing';
import { Card, CircleButton, IconTile, Row, Screen, SectionHeader, Text, textStyles } from '../../components/ui';
import { colors, toneColor, type Tone } from '../../theme';

type InProgress = {
  name: string;
  detail: string;
  icon: IconName;
  tone: Tone;
  progress?: number;
  time?: string;
};

const IN_PROGRESS: InProgress[] = [
  { name: 'Deep work block', detail: '45 of 90 min · Focus', icon: 'target', tone: 'cyan', progress: 0.5 },
  { name: 'Read 20 pages', detail: '12 of 20 pages · Learning', icon: 'book', tone: 'pink', progress: 0.6 },
  { name: 'Evening walk', detail: '30 min · Fitness', icon: 'moon', tone: 'neutral', time: '18:30' },
];

function todayLabel(d = new Date()) {
  const weekday = d.toLocaleDateString('en-GB', { weekday: 'long' });
  const month = d.toLocaleDateString('en-GB', { month: 'long' });
  return `${weekday}, ${d.getDate()} ${month}`;
}

function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ gap: 2, flex: 1 }}>
          <Text style={textStyles.caption}>{todayLabel()}</Text>
          <Text style={styles.title} accessibilityRole="header">
            {greeting()}, Maya
          </Text>
        </View>
        <CircleButton label="Notifications, 2 new">
          <Icon name="bell" size={20} color={colors.text} />
          <View style={styles.badge} />
        </CircleButton>
      </View>

      <View style={styles.today} accessibilityLabel="Today's progress">
        <View style={styles.ringBox}>
          <Svg width={244} height={244} style={styles.ringHalo}>
            <Defs>
              <RadialGradient id="homeHalo" cx="50%" cy="50%" r="50%">
                <Stop offset="0" stopColor={colors.cyan} stopOpacity={0.14} />
                <Stop offset="0.65" stopColor={colors.bg} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={122} cy={122} r={122} fill="url(#homeHalo)" />
          </Svg>
          <ProgressRing size={170} strokeWidth={14} progress={5 / 7} color={colors.cyan} glow bleed={7} ticks="1 9" accessibilityLabel="5 of 7 habits done today" />
          <View style={styles.ringLabel} pointerEvents="none">
            <Text style={styles.ringValue}>
              5<Text style={styles.ringTotal}>/7</Text>
            </Text>
            <Text style={textStyles.caption}>habits today</Text>
          </View>
        </View>
        <Text style={styles.streakLine}>
          2 left to keep your <Text style={{ fontWeight: '600' }}>12-day streak</Text> alive
        </Text>
      </View>

      <View style={styles.stats}>
        <StatCard icon="clock" tone="cyan" label="Focus time" value="3h 42m" note="+18% vs last Monday" />
        <StatCard icon="flame" tone="pink" label="Streak" value="12 days" note="Personal best: 21" />
      </View>

      <View style={{ gap: 12 }}>
        <SectionHeader title="In progress" action="See all" onAction={() => router.navigate('/activity')} />
        <View style={{ gap: 8 }}>
          {IN_PROGRESS.map((h) => (
            <Row key={h.name} height={60} style={styles.habitRow} onPress={() => router.navigate('/habits')} accessibilityLabel={`${h.name}, ${h.detail}`}>
              <IconTile icon={h.icon} tone={h.tone} />
              <View style={styles.rowText}>
                <Text style={textStyles.rowTitle}>{h.name}</Text>
                <Text style={textStyles.rowSub}>{h.detail}</Text>
              </View>
              {h.progress != null ? (
                <ProgressRing size={30} strokeWidth={3} progress={h.progress} color={toneColor[h.tone]} trackColor={colors.border} />
              ) : (
                <View style={styles.timeChip}>
                  <Text style={styles.timeChipText}>{h.time}</Text>
                </View>
              )}
            </Row>
          ))}
        </View>
      </View>
    </Screen>
  );
}

function StatCard({ icon, tone, label, value, note }: { icon: IconName; tone: Tone; label: string; value: string; note: string }) {
  return (
    <Card style={styles.statCard}>
      <View style={styles.statLabel}>
        <Icon name={icon} size={16} color={toneColor[tone]} strokeWidth={2.2} />
        <Text style={textStyles.caption}>{label}</Text>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={[styles.statNote, { color: toneColor[tone] }]}>{note}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.4 },
  badge: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.pink,
    borderWidth: 2,
    borderColor: colors.surface,
    boxShadow: `0 0 8px ${colors.pink}`,
  },
  today: { alignItems: 'center', gap: 12 },
  ringBox: { width: 184, height: 184, alignItems: 'center', justifyContent: 'center' },
  ringHalo: { position: 'absolute', left: -30, top: -30 },
  ringLabel: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  ringValue: { fontSize: 40, lineHeight: 44, fontWeight: '700', letterSpacing: -1 },
  ringTotal: { color: colors.muted, fontWeight: '500' },
  streakLine: { fontSize: 15, lineHeight: 20, color: colors.muted, textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 12 },
  statCard: { flex: 1, padding: 16, gap: 8 },
  statLabel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statValue: { fontSize: 26, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5 },
  statNote: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  habitRow: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
  },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  timeChip: {
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 10,
  },
  timeChipText: { fontSize: 13, fontWeight: '600' },
});
