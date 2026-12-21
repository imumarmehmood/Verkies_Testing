import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '../../components/Icon';
import { CircleButton, Group, GroupLabel, IconTile, Row, Screen, Text, textStyles } from '../../components/ui';
import { categoryLabel, useHabits } from '../../state/habits';
import { colors } from '../../theme';

/**
 * The design's tab bar has a "Habits" tab with no screen of its own; this is a plain list
 * built from the same rows and groups, so the tab works and new habits have somewhere to show up.
 */
export default function HabitsScreen() {
  const { habits, toggleHabit } = useHabits();
  const done = habits.filter((h) => h.done).length;

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={textStyles.largeTitle} accessibilityRole="header">
          Habits
        </Text>
        <CircleButton label="New habit" onPress={() => router.push('/create')}>
          <Icon name="plus" size={20} color={colors.text} />
        </CircleButton>
      </View>

      <View style={{ gap: 8 }}>
        <GroupLabel>{`Today · ${done} of ${habits.length} done`}</GroupLabel>
        <Group>
          {habits.map((h, i) => (
            <Row key={h.id} height={60} divider={i > 0}>
              <IconTile icon={h.icon} tone={h.tone} />
              <View style={styles.rowText}>
                <Text style={[textStyles.rowTitle, h.done && styles.doneTitle]}>{h.name}</Text>
                <Text style={textStyles.rowSub}>
                  {h.repeat} · {h.reminder} · {categoryLabel(h.category)}
                </Text>
              </View>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: h.done }}
                accessibilityLabel={`Mark ${h.name} done`}
                hitSlop={10}
                onPress={() => toggleHabit(h.id)}
                style={[styles.check, h.done && styles.checkOn]}
              >
                {h.done ? <Icon name="check" size={16} color={colors.bg} strokeWidth={3} /> : null}
              </Pressable>
            </Row>
          ))}
        </Group>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  doneTitle: { color: colors.muted },
  check: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkOn: { backgroundColor: colors.cyan, borderColor: colors.cyan, boxShadow: '0 0 12px rgba(0,245,212,0.5)' },
});
