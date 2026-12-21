import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Fragment } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, glow, TAB_BAR_HEIGHT } from '../theme';
import { Icon, type IconName } from './Icon';
import { Text, useTabBarBottom } from './ui';

const TABS: Record<string, { label: string; icon: IconName }> = {
  home: { label: 'Home', icon: 'home' },
  activity: { label: 'Activity', icon: 'activity' },
  habits: { label: 'Habits', icon: 'checklist' },
  profile: { label: 'Profile', icon: 'user' },
};

/** Floating, frosted tab bar with the raised neon "new habit" button in the middle. */
export function TabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const bottom = useTabBarBottom();
  const middle = Math.ceil(state.routes.length / 2);

  return (
    <View style={[styles.wrap, { bottom }]} accessibilityRole="tablist">
      <View style={styles.background} pointerEvents="none">
        <BlurView tint="dark" intensity={40} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, styles.tint]} />
      </View>

      {state.routes.map((route, index) => {
        const meta = TABS[route.name];
        if (!meta) return null;
        const focused = state.index === index;
        const color = focused ? colors.cyan : colors.muted;

        const onPress = () => {
          const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Fragment key={route.key}>
            {index === middle ? <CreateButton /> : null}
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              onPress={onPress}
              style={({ pressed }) => [styles.tab, pressed && { opacity: 0.7 }]}
            >
              <View style={focused ? styles.iconGlow : undefined}>
                <Icon name={meta.icon} size={24} color={color} />
              </View>
              <Text style={[styles.label, { color, fontWeight: focused ? '600' : '500' }]}>{meta.label}</Text>
            </Pressable>
          </Fragment>
        );
      })}
    </View>
  );
}

function CreateButton() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="New habit"
      onPress={() => router.push('/create')}
      style={({ pressed }) => [styles.fab, pressed && { transform: [{ scale: 0.94 }] }]}
    >
      <Icon name="plus" size={26} color={colors.bg} strokeWidth={2.6} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: TAB_BAR_HEIGHT,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: glow.tabBar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
  },
  background: { ...StyleSheet.absoluteFill, borderRadius: 27, overflow: 'hidden' },
  tint: { backgroundColor: 'rgba(20,24,36,0.72)' },
  tab: { width: 56, height: 52, alignItems: 'center', justifyContent: 'center', gap: 3 },
  iconGlow: { filter: 'drop-shadow(0px 0px 6px rgba(0,245,212,0.7))' },
  label: { fontSize: 10 },
  fab: {
    width: 56,
    height: 56,
    marginTop: -26,
    borderRadius: 28,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: glow.fab,
  },
});
