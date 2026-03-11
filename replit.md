# StressBuddy

A mental wellness mobile app built with Expo (React Native) and Express backend.

## Overview

StressBuddy helps users reduce stress through guided breathing exercises, relaxing sounds, mini-games, and mindfulness activities that help lower cortisol and calm the mind.

## Architecture

- **Frontend**: Expo Router (file-based routing), React Native
- **Backend**: Express + TypeScript (port 5000)
- **Storage**: AsyncStorage for local persistence (no database needed)
- **State**: React Context (`context/AppContext.tsx`)

## App Flow

1. **Login** → welcoming screen with animated breathing illustration
2. **Onboarding** (3 steps): name entry → sleep/wake time picker → break interval selector
3. **Notification Permission** → friendly permission request screen
4. **Main App** (3 tabs): Home → Streaks → Profile

## Screens

### Auth/Onboarding
- `app/login.tsx` — Google-style sign-in with animated circles
- `app/onboarding.tsx` — 3-step setup: name, sleep schedule, break intervals
- `app/notification-permission.tsx` — notifications explainer + enable button

### Main Tabs
- `app/(tabs)/index.tsx` — Home: greeting, daily progress, hero card, 6 activity cards
- `app/(tabs)/streaks.tsx` — Streak tracker: flame counter, 4-week calendar, stats
- `app/(tabs)/profile.tsx` — Profile: user info, schedule display, stats, settings

### Activity Screens
- `app/exercise/[type].tsx` — Breathing exercises with animated circle, phases, timer
  - Types: `deep`, `calm` (4-7-8), `box`, `mindfulness`, `progressive`
- `app/sounds.tsx` — Relaxing sounds player with waveform animation (8 tracks)
- `app/games.tsx` — Bubble Pop stress relief game with score tracking

## State Management (`context/AppContext.tsx`)

Persisted fields (AsyncStorage key: `@stressbuddy_data`):
- `userName`, `isOnboarded`
- `sleepHour/Minute`, `wakeHour/Minute`, `breakInterval`
- `notificationsEnabled`
- `totalSessions`, `todaySessions`, `currentStreak`, `longestStreak`
- `lastStreakDate`, `sessionHistory[]`

**Streak rule**: Complete 4+ sessions in a day to earn 1 streak day.

## Color Palette

All colors in `constants/colors.ts`:
- Primary: `#5B9E8F` (sage teal)
- Background: `#F5F9F7` (near-white mint)
- Text: `#1E3A35` (dark forest green)
- Accent: `#F5A78A` (warm coral)
- Multiple gradient pairs for each activity type

## Workflows

- **Start Backend**: `npm run server:dev` (port 5000)
- **Start Frontend**: `npm run expo:dev` (port 8081)

## Key Dependencies

- `expo-linear-gradient` — gradient backgrounds/cards
- `expo-haptics` — haptic feedback on interactions
- `@react-native-async-storage/async-storage` — local persistence
- `expo-blur` — tab bar blur effect (iOS)
- `react-native-safe-area-context` — notch/Dynamic Island handling
