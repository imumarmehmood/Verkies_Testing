import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import type { IconName } from '../../components/Icon';
import { NeonSwitch } from '../../components/NeonSwitch';
import { Chevron, Group, GroupLabel, IconTile, Row, Screen, Text, textStyles } from '../../components/ui';
import { colors, type Tone } from '../../theme';

type PrefId = 'reminders' | 'sounds' | 'report';

const PREFS: { id: PrefId; label: string; icon: IconName; tone: Tone }[] = [
  { id: 'reminders', label: 'Daily reminders', icon: 'bell', tone: 'cyan' },
  { id: 'sounds', label: 'Focus sounds', icon: 'headphones', tone: 'pink' },
  { id: 'report', label: 'Weekly report', icon: 'report', tone: 'neutral' },
];

export default function ProfileScreen() {
  const [prefs, setPrefs] = useState<Record<PrefId, boolean>>({ reminders: true, sounds: true, report: false });

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={textStyles.largeTitle} accessibilityRole="header">
          Profile
        </Text>
        <Pressable accessibilityRole="button" hitSlop={8} style={styles.edit}>
          {({ pressed }) => <Text style={[styles.editLabel, pressed && { opacity: 0.6 }]}>Edit</Text>}
        </Pressable>
      </View>

      <View style={styles.account} accessibilityLabel="Account">
        <View style={styles.avatarRing}>
          <View style={styles.avatar} accessibilityRole="image" accessibilityLabel="Maya Robinson">
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="avatarFill" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor={colors.border} />
                  <Stop offset="1" stopColor={colors.surface} />
                </LinearGradient>
              </Defs>
              <Rect width="100%" height="100%" fill="url(#avatarFill)" />
            </Svg>
            <Text style={styles.initials}>MR</Text>
          </View>
        </View>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Text style={styles.name}>Maya Robinson</Text>
          <Text style={styles.handle}>@mayarobinson · Member since March 2025</Text>
        </View>
      </View>

      <View style={styles.stats} accessibilityLabel="Key stats">
        <Stat value="12" label="Day streak" color={colors.pink} glow="rgba(255,42,133,0.45)" />
        <Stat value="86h" label="Focus in Dec" color={colors.cyan} glow="rgba(0,245,212,0.45)" divider />
        <Stat value="214" label="Check-ins" color={colors.text} divider />
      </View>

      <View style={{ gap: 8 }}>
        <GroupLabel>Preferences</GroupLabel>
        <Group>
          {PREFS.map((p, i) => (
            <Row key={p.id} divider={i > 0}>
              <IconTile icon={p.icon} tone={p.tone} size={30} radius={8} iconSize={16} />
              <Text style={[textStyles.body, { flex: 1 }]}>{p.label}</Text>
              <NeonSwitch
                value={prefs[p.id]}
                accessibilityLabel={p.label}
                onValueChange={(next) => setPrefs((cur) => ({ ...cur, [p.id]: next }))}
              />
            </Row>
          ))}
        </Group>
      </View>

      <View style={{ gap: 8 }}>
        <GroupLabel>Account</GroupLabel>
        <Group>
          <Row onPress={() => {}} accessibilityLabel="Apple Health, connected">
            <IconTile icon="heart" tone="pink" size={30} radius={8} iconSize={16} />
            <Text style={[textStyles.body, { flex: 1 }]}>Apple Health</Text>
            <Text style={styles.rowValue}>Connected</Text>
            <Chevron />
          </Row>
          <Row divider onPress={() => {}}>
            <IconTile icon="shield" tone="neutral" size={30} radius={8} iconSize={16} />
            <Text style={[textStyles.body, { flex: 1 }]}>Privacy & data</Text>
            <Chevron />
          </Row>
        </Group>
      </View>
    </Screen>
  );
}

function Stat({ value, label, color, glow, divider }: { value: string; label: string; color: string; glow?: string; divider?: boolean }) {
  return (
    <View style={[styles.stat, divider && styles.statDivider]}>
      <Text
        style={[
          styles.statValue,
          { color },
          glow ? { textShadowColor: glow, textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } } : null,
        ]}
      >
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  edit: { height: 44, justifyContent: 'center', paddingLeft: 12, paddingRight: 4 },
  editLabel: { fontSize: 17, color: colors.cyan },
  account: { alignItems: 'center', gap: 12 },
  avatarRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    padding: 4,
    borderWidth: 2,
    borderColor: colors.cyan,
    boxShadow: '0 0 18px rgba(0,245,212,0.55), inset 0 0 12px rgba(0,245,212,0.25)',
  },
  avatar: { flex: 1, borderRadius: 50, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 32, fontWeight: '700', letterSpacing: -0.5 },
  name: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  handle: { fontSize: 15, lineHeight: 20, color: colors.muted },
  stats: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingVertical: 14,
  },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statDivider: { borderLeftWidth: 1, borderLeftColor: colors.border },
  statValue: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  statLabel: { fontSize: 12, lineHeight: 16, color: colors.muted },
  rowValue: { fontSize: 15, color: colors.muted },
});
