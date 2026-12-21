import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '../components/Icon';
import { Chevron, PrimaryButton, Row, Text } from '../components/ui';
import { CATEGORIES, useHabits, type Category } from '../state/habits';
import { colors, fontFamily, toneColor } from '../theme';

const REPEAT = ['Every day', 'Weekdays', 'Weekends', '3× a week'];
const REMINDER = ['07:30', '12:00', '18:30', '21:00', 'Off'];

const cycle = (list: string[], cur: string) => list[(list.indexOf(cur) + 1) % list.length];

/** "New habit" bottom sheet, presented over the current tab. */
export default function CreateHabitSheet() {
  const insets = useSafeAreaInsets();
  const { addHabit } = useHabits();
  const [name, setName] = useState('');
  const [focused, setFocused] = useState(false);
  const [category, setCategory] = useState<Category>('fitness');
  const [repeat, setRepeat] = useState(REPEAT[0]);
  const [reminder, setReminder] = useState(REMINDER[0]);

  const [slide] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(slide, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [slide]);

  const close = (then: () => void) => {
    Animated.timing(slide, { toValue: 0, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }).start(then);
  };
  const cancel = () => close(() => (router.canGoBack() ? router.back() : router.replace('/home')));
  const confirm = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    addHabit({ name: trimmed, category, repeat, reminder });
    close(() => router.dismissTo('/habits'));
  };

  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [640, 0] });
  const canConfirm = name.trim().length > 0;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: slide }]}>
        <BlurView tint="dark" intensity={12} style={StyleSheet.absoluteFill} />
        <Pressable style={[StyleSheet.absoluteFill, styles.scrim]} onPress={cancel} accessibilityLabel="Dismiss" accessibilityRole="button" />
      </Animated.View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.anchor} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          aria-modal
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 14, transform: [{ translateY }] }]}
        >
          <View style={styles.grabber} />

          <View style={styles.navRow}>
            <Pressable onPress={cancel} hitSlop={10} accessibilityRole="button" style={styles.navSide}>
              {({ pressed }) => <Text style={[styles.cancel, pressed && { opacity: 0.6 }]}>Cancel</Text>}
            </Pressable>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              New habit
            </Text>
            <View style={styles.navSide} />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={styles.label} nativeID="habitNameLabel">
              Name
            </Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Morning stretch"
              placeholderTextColor={colors.faint}
              selectionColor={colors.cyan}
              cursorColor={colors.cyan}
              accessibilityLabelledBy="habitNameLabel"
              aria-label="Name"
              returnKeyType="done"
              onSubmitEditing={confirm}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={[styles.input, focused && styles.inputFocused]}
            />
          </View>

          <View style={{ gap: 10 }}>
            <Text style={styles.label}>Category</Text>
            <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Category">
              {CATEGORIES.map((c) => {
                const on = c.id === category;
                const tone = toneColor[c.tone];
                return (
                  <Pressable
                    key={c.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: on }}
                    onPress={() => setCategory(c.id)}
                    style={[
                      styles.chip,
                      { borderColor: on ? tone : `${tone}73`, backgroundColor: on ? `${tone}26` : 'transparent' },
                      on && { boxShadow: `0 0 16px ${tone}59` },
                    ]}
                  >
                    {on ? <Icon name="check" size={14} color={tone} strokeWidth={3} /> : null}
                    <Text style={[styles.chipLabel, { color: on ? tone : colors.text }]}>{c.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.options}>
            <Row onPress={() => setRepeat(cycle(REPEAT, repeat))} accessibilityLabel={`Repeat, ${repeat}`} style={styles.optionRow}>
              <Text style={styles.optionLabel}>Repeat</Text>
              <Text style={styles.optionValue}>{repeat}</Text>
              <Chevron />
            </Row>
            <Row
              divider
              onPress={() => setReminder(cycle(REMINDER, reminder))}
              accessibilityLabel={`Reminder, ${reminder}`}
              style={styles.optionRow}
            >
              <Text style={styles.optionLabel}>Reminder</Text>
              <Text style={[styles.optionValue, reminder !== 'Off' && styles.optionValueOn]}>{reminder}</Text>
              <Chevron />
            </Row>
          </View>

          <View style={[{ marginTop: 4 }, !canConfirm && { opacity: 0.45 }]} aria-disabled={!canConfirm}>
            <PrimaryButton label="Confirm" onPress={confirm} />
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrim: { backgroundColor: colors.scrim },
  anchor: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    paddingTop: 8,
    paddingHorizontal: 20,
    gap: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    boxShadow: '0 -20px 60px rgba(0,0,0,0.6), 0 -1px 0 rgba(0,245,212,0.08)',
  },
  grabber: { alignSelf: 'center', width: 36, height: 5, borderRadius: 3, backgroundColor: colors.grabber },
  navRow: { flexDirection: 'row', alignItems: 'center', height: 32, marginTop: -8 },
  navSide: { width: 80 },
  cancel: { fontSize: 17, color: colors.muted, paddingVertical: 6 },
  sheetTitle: { flex: 1, textAlign: 'center', fontSize: 17, lineHeight: 22, fontWeight: '600' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.muted },
  input: {
    height: 52,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.text,
    fontFamily,
    fontSize: 17,
    outlineWidth: 0,
  },
  inputFocused: {
    borderColor: colors.cyan,
    boxShadow: '0 0 0 3px rgba(0,245,212,0.14), 0 0 18px rgba(0,245,212,0.18)',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipLabel: { fontSize: 15, fontWeight: '500' },
  options: {
    borderRadius: 14,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  optionRow: { paddingHorizontal: 16 },
  optionLabel: { flex: 1, fontSize: 17 },
  optionValue: { fontSize: 17, color: colors.muted },
  optionValueOn: { color: colors.cyan, fontWeight: '500' },
});
