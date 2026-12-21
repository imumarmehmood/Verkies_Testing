import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text as RNText,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fontFamily, glow, TAB_BAR_HEIGHT, toneColor, toneTile, type Tone } from '../theme';
import { Icon, type IconName } from './Icon';

export function Text({ style, ...rest }: TextProps) {
  return <RNText {...rest} style={[styles.text, style]} />;
}

/** Distance between the floating tab bar and the bottom edge, as in the design (24pt on a notched iPhone). */
export function useTabBarBottom() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom - 10, 16);
}

/** Top padding that clears the status bar and matches the design's 58pt on a 47pt-inset iPhone. */
export function useScreenTop() {
  const insets = useSafeAreaInsets();
  return Math.max(insets.top, 20) + 11;
}

type ScreenProps = { children: ReactNode; gap?: number };

/** A dark, scrollable tab screen that leaves room for the floating tab bar. */
export function Screen({ children, gap = 20 }: ScreenProps) {
  const top = useScreenTop();
  const tabBarBottom = useTabBarBottom();
  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: top,
          paddingHorizontal: 20,
          paddingBottom: tabBarBottom + TAB_BAR_HEIGHT + 24,
          gap,
        }}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function Card({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function IconTile({ icon, tone, size = 36, radius = 10, iconSize = 18 }: {
  icon: IconName;
  tone: Tone;
  size?: number;
  radius?: number;
  iconSize?: number;
}) {
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: radius, backgroundColor: toneTile[tone] }]}>
      <Icon name={icon} size={iconSize} color={toneColor[tone]} strokeWidth={2.1} />
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle} accessibilityRole="header">
        {title}
      </Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="link">
          {({ pressed }) => <Text style={[styles.sectionAction, pressed && styles.pressed]}>{action}</Text>}
        </Pressable>
      ) : null}
    </View>
  );
}

/** Small uppercase label above a grouped list, iOS Settings style. */
export function GroupLabel({ children }: { children: string }) {
  return (
    <Text style={styles.groupLabel} accessibilityRole="header">
      {children}
    </Text>
  );
}

/** Rounded group of rows separated by hairlines. */
export function Group({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.group, style]}>{children}</View>;
}

type RowProps = Omit<PressableProps, 'children' | 'style'> & {
  divider?: boolean;
  height?: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** A row inside a Group or a standalone card row; pressable when given onPress. */
export function Row({ divider, height = 52, children, style, onPress, ...rest }: RowProps) {
  const content = (pressed: boolean) => [
    styles.row,
    { height },
    divider && styles.rowDivider,
    style,
    pressed && onPress ? styles.rowPressed : null,
  ];
  if (!onPress) {
    return <View style={content(false)}>{children}</View>;
  }
  return (
    <Pressable accessibilityRole="button" onPress={onPress} {...rest} style={({ pressed }) => content(pressed)}>
      {children}
    </Pressable>
  );
}

export function Chevron() {
  return <Icon name="chevronRight" size={16} color={colors.faint} strokeWidth={2.4} />;
}

export function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      {({ pressed }) => (
        <View style={[styles.primary, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}>
          <Text style={styles.primaryLabel}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

export function CircleButton({ label, onPress, children }: { label: string; onPress?: () => void; children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.circleButton, pressed && styles.rowPressed]}
    >
      {children}
    </Pressable>
  );
}

export const textStyles = StyleSheet.create({
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: -0.6 },
  rowTitle: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  rowSub: { fontSize: 13, lineHeight: 16, color: colors.muted },
  body: { fontSize: 17, lineHeight: 22 },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500', color: colors.muted },
} satisfies Record<string, TextStyle>);

const styles = StyleSheet.create({
  text: { color: colors.text, fontFamily },
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
  },
  tile: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  sectionTitle: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  sectionAction: { fontSize: 15, color: colors.cyan },
  pressed: { opacity: 0.6 },
  groupLabel: {
    marginLeft: 16,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  group: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  rowPressed: { backgroundColor: colors.surfaceRaised },
  primary: {
    height: 56,
    borderRadius: 999,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: glow.cyanButton,
  },
  primaryLabel: { color: colors.bg, fontSize: 17, fontWeight: '600' },
  circleButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
