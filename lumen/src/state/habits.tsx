import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { IconName } from '../components/Icon';
import type { Tone } from '../theme';

export type Category = 'focus' | 'fitness' | 'mindfulness' | 'learning' | 'sleep' | 'health';

export const CATEGORIES: { id: Category; label: string; tone: Exclude<Tone, 'neutral'>; icon: IconName }[] = [
  { id: 'focus', label: 'Focus', tone: 'cyan', icon: 'target' },
  { id: 'fitness', label: 'Fitness', tone: 'pink', icon: 'sun' },
  { id: 'mindfulness', label: 'Mindfulness', tone: 'cyan', icon: 'moon' },
  { id: 'learning', label: 'Learning', tone: 'pink', icon: 'book' },
  { id: 'sleep', label: 'Sleep', tone: 'cyan', icon: 'moon' },
  { id: 'health', label: 'Health', tone: 'pink', icon: 'heart' },
];

export const categoryLabel = (id: Category) => CATEGORIES.find((c) => c.id === id)?.label ?? id;

export type Habit = {
  id: string;
  name: string;
  category: Category;
  icon: IconName;
  tone: Tone;
  repeat: string;
  reminder: string;
  done: boolean;
};

const INITIAL: Habit[] = [
  { id: 'deep-work', name: 'Deep work block', category: 'focus', icon: 'target', tone: 'cyan', repeat: 'Every day', reminder: '09:00', done: false },
  { id: 'read', name: 'Read 20 pages', category: 'learning', icon: 'book', tone: 'pink', repeat: 'Every day', reminder: '21:30', done: false },
  { id: 'walk', name: 'Evening walk', category: 'fitness', icon: 'moon', tone: 'neutral', repeat: 'Every day', reminder: '18:30', done: false },
  { id: 'stretch', name: 'Morning stretch', category: 'fitness', icon: 'sun', tone: 'pink', repeat: 'Every day', reminder: '07:30', done: true },
];

type HabitsContext = {
  habits: Habit[];
  addHabit: (h: Pick<Habit, 'name' | 'category' | 'repeat' | 'reminder'>) => void;
  toggleHabit: (id: string) => void;
};

const Ctx = createContext<HabitsContext | null>(null);

export function HabitsProvider({ children }: { children: ReactNode }) {
  const [habits, setHabits] = useState<Habit[]>(INITIAL);

  const addHabit = useCallback<HabitsContext['addHabit']>(({ name, category, repeat, reminder }) => {
    const cat = CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
    setHabits((prev) => [
      ...prev,
      { id: `${Date.now()}`, name, category, icon: cat.icon, tone: cat.tone, repeat, reminder, done: false },
    ]);
  }, []);

  const toggleHabit = useCallback((id: string) => {
    setHabits((prev) => prev.map((h) => (h.id === id ? { ...h, done: !h.done } : h)));
  }, []);

  const value = useMemo(() => ({ habits, addHabit, toggleHabit }), [habits, addHabit, toggleHabit]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHabits() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useHabits must be used inside HabitsProvider');
  return ctx;
}
