# Lumen

Habit & focus tracker, built with Expo (React Native + TypeScript) and Expo Router from the
"Lumen — iOS App UI" design: Welcome, Home, New habit, Activity and Profile.

- Background `#0B0D12`, neon accents `#00F5D4` (cyan) and `#FF2A85` (pink) — see `src/theme.ts`.
- Floating frosted tab bar with a raised "+" that opens the New habit sheet (`src/components/TabBar.tsx`).
- Profile preferences use a working animated switch (`src/components/NeonSwitch.tsx`).

## Run

```bash
npm install
npx expo start        # scan the QR code with Expo Go on an iPhone, or press i for the iOS Simulator
```

## Layout

```
src/app/index.tsx            Welcome
src/app/(tabs)/home.tsx      Home
src/app/(tabs)/activity.tsx  Activity (7D / 30D / All chart)
src/app/(tabs)/habits.tsx    Habits list (target of the tab bar's Habits tab)
src/app/(tabs)/profile.tsx   Profile (toggles)
src/app/create.tsx           New habit sheet (transparent modal)
src/components/              Icons, rings, switch, tab bar, shared UI
src/state/habits.tsx         In-memory habits store shared by Habits and New habit
```

Checks: `npm run typecheck` and `npx expo lint`.
