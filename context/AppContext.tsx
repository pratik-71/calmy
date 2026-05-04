import AsyncStorage from "@react-native-async-storage/async-storage";
import { Session } from "@supabase/supabase-js";
import * as Notifications from "expo-notifications";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import { supabase } from "@/lib/supabase";

interface SessionRecord {
  date: string;
  type: string;
  duration: number;
}

interface AppState {
  userName: string;
  isOnboarded: boolean | null;
  isPremium: boolean;
  sleepHour: number;
  sleepMinute: number;
  wakeHour: number;
  wakeMinute: number;
  breakInterval: number;
  notificationsEnabled: boolean;
  totalSessions: number;
  todaySessions: number;
  currentStreak: number;
  longestStreak: number;
  lastStreakDate: string | null;
  sessionHistory: SessionRecord[];
  session: Session | null;
}

interface AppContextType extends AppState {
  setUserName: (name: string) => void;
  completeOnboarding: (settings: {
    userName: string;
    sleepHour: number;
    sleepMinute: number;
    wakeHour: number;
    wakeMinute: number;
    breakInterval: number;
  }) => void;
  updateSettings: (settings: Partial<AppState>) => void;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setPremium: (val: boolean) => void;
  recordSession: (type: string, duration: number) => void;
  resetOnboarding: () => void;
  logout: () => void;
}

const STORAGE_KEY = "@calmyeverywhere_data";

const defaultState: AppState = {
  userName: "Friend",
  isOnboarded: null,
  isPremium: true,
  sleepHour: 22,
  sleepMinute: 30,
  wakeHour: 7,
  wakeMinute: 0,
  breakInterval: 40,
  notificationsEnabled: false,
  totalSessions: 0,
  todaySessions: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastStreakDate: null,
  sessionHistory: [],
  session: null,
};

const AppContext = createContext<AppContextType | null>(null);

function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addDays(dateString: string, days: number): string {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  const nextYear = date.getFullYear();
  const nextMonth = String(date.getMonth() + 1).padStart(2, "0");
  const nextDay = String(date.getDate()).padStart(2, "0");
  return `${nextYear}-${nextMonth}-${nextDay}`;
}

function getNotificationTimes(
  wakeH: number,
  wakeM: number,
  sleepH: number,
  sleepM: number,
  interval: number
): { hour: number; minute: number }[] {
  if (interval <= 0) return [];

  const startMinutes = wakeH * 60 + wakeM;
  const endMinutes = sleepH * 60 + sleepM;
  let activeMinutes = endMinutes - startMinutes;
  if (activeMinutes <= 0) activeMinutes += 1440;

  const times: { hour: number; minute: number }[] = [];
  for (let offset = interval; offset < activeMinutes; offset += interval) {
    const totalMinutes = (startMinutes + offset) % 1440;
    times.push({
      hour: Math.floor(totalMinutes / 60),
      minute: totalMinutes % 60,
    });
  }

  return times;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const schedulingRef = useRef<boolean>(false);

  useEffect(() => {
    void loadData();
  }, []);

  const loadData = async () => {
    try {
      let notificationsGranted = false;
      if (Platform.OS !== "web") {
        const { status } = await Notifications.getPermissionsAsync();
        notificationsGranted = status === "granted";
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const today = getTodayString();
        const todaySessions =
          saved.lastActivityDate === today ? saved.todaySessions ?? 0 : 0;

        setState({
          ...defaultState,
          ...saved,
          notificationsEnabled:
            notificationsGranted && Boolean(saved.notificationsEnabled),
          todaySessions,
          isOnboarded: saved.isOnboarded ?? false,
          session,
        });
      } else {
        setState((prev) => ({ ...prev, isOnboarded: false, session }));
      }
    } catch (error) {
      console.error("Error loading app data:", error);
      setState((prev) => ({ ...prev, isOnboarded: false }));
    }
  };

  const scheduleNotifications = useCallback(
    async (
      enabled: boolean,
      wakeH: number,
      wakeM: number,
      sleepH: number,
      sleepM: number,
      interval: number
    ) => {
      if (Platform.OS === "web") return;
      if (schedulingRef.current) return;
      schedulingRef.current = true;

      try {
        await Notifications.cancelAllScheduledNotificationsAsync();

        if (!enabled) return;

        const { status } = await Notifications.getPermissionsAsync();
        if (status !== "granted") return;

        const notificationTimes = getNotificationTimes(
          wakeH,
          wakeM,
          sleepH,
          sleepM,
          interval
        );

        for (const { hour, minute } of notificationTimes) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: "Time for a mindful moment 🌿",
              body: "Take a deep breath and stay balanced.",
              sound: true,
              badge: 0,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour,
              minute,
            },
          });
        }
      } catch (error) {
        console.error("Error scheduling notifications:", error);
      } finally {
        schedulingRef.current = false;
      }
    },
    []
  );

  useEffect(() => {
    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((prev) => ({ ...prev, session }));
    });

    return () => {
      authSubscription.unsubscribe();
    };
  }, []);

  const saveData = useCallback(
    async (newState: AppState) => {
      try {
        const today = getTodayString();
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ ...newState, lastActivityDate: today })
        );

        void scheduleNotifications(
          newState.notificationsEnabled,
          newState.wakeHour,
          newState.wakeMinute,
          newState.sleepHour,
          newState.sleepMinute,
          newState.breakInterval
        );
      } catch (error) {
      console.error("Error saving app data:", error);
    }
    },
    [scheduleNotifications]
  );

  const setUserName = (name: string) => {
    setState((prev) => {
      const next = { ...prev, userName: name };
      void saveData(next);
      return next;
    });
  };

  const completeOnboarding = (settings: {
    userName: string;
    sleepHour: number;
    sleepMinute: number;
    wakeHour: number;
    wakeMinute: number;
    breakInterval: number;
  }) => {
    setState((prev) => {
      const next = { ...prev, ...settings, isOnboarded: true };
      void saveData(next);
      return next;
    });
  };

  const updateSettings = (settings: Partial<AppState>) => {
    setState((prev) => {
      const next = { ...prev, ...settings };
      void saveData(next);
      return next;
    });
  };

  const setNotificationsEnabled = async (enabled: boolean) => {
    if (Platform.OS !== "web" && enabled) {
      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== "granted") {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== "granted") {
        setState((prev) => {
          if (!prev.notificationsEnabled) return prev;
          const next = { ...prev, notificationsEnabled: false };
          void saveData(next);
          return next;
        });
        return;
      }
    }

    setState((prev) => {
      if (prev.notificationsEnabled === enabled) return prev;
      const next = { ...prev, notificationsEnabled: enabled };
      void saveData(next);
      return next;
    });
  };

  const setPremium = (val: boolean) => {
    setState((prev) => {
      const next = { ...prev, isPremium: val };
      void saveData(next);
      return next;
    });
  };

  const recordSession = (type: string, duration: number) => {
    setState((prev) => {
      const today = getTodayString();
      const newTodaySessions = prev.todaySessions + 1;
      const newTotalSessions = prev.totalSessions + 1;
      const newRecord: SessionRecord = { date: today, type, duration };
      const newHistory = [newRecord, ...prev.sessionHistory].slice(0, 200);

      let newStreak = prev.currentStreak;
      let newLongest = prev.longestStreak;
      let newLastStreakDate = prev.lastStreakDate;

      if (newTodaySessions >= 4 && prev.lastStreakDate !== today) {
        const yesterdayStr = addDays(today, -1);
        if (
          prev.lastStreakDate === yesterdayStr ||
          prev.lastStreakDate === null
        ) {
          newStreak = prev.currentStreak + 1;
        } else if (prev.lastStreakDate !== today) {
          newStreak = 1;
        }
        newLastStreakDate = today;
        newLongest = Math.max(newStreak, prev.longestStreak);
      }

      const next = {
        ...prev,
        todaySessions: newTodaySessions,
        totalSessions: newTotalSessions,
        sessionHistory: newHistory,
        currentStreak: newStreak,
        longestStreak: newLongest,
        lastStreakDate: newLastStreakDate,
      };
      void saveData(next);
      return next;
    });
  };

  const resetOnboarding = () => {
    setState((prev) => {
      const next = { ...prev, isOnboarded: false };
      void saveData(next);
      return next;
    });
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {}
    setState({ ...defaultState, isOnboarded: false, session: null });
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        setUserName,
        completeOnboarding,
        updateSettings,
        setNotificationsEnabled,
        setPremium,
        recordSession,
        resetOnboarding,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
