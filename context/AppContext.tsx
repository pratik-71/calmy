import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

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
  setNotificationsEnabled: (enabled: boolean) => void;
  setPremium: (val: boolean) => void;
  recordSession: (type: string, duration: number) => void;
  resetOnboarding: () => void;
  logout: () => void;
}

const STORAGE_KEY = "@stressbuddy_data";

const defaultState: AppState = {
  userName: "Friend",
  isOnboarded: null,
  isPremium: false,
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
};

const AppContext = createContext<AppContextType | null>(null);

function getTodayString(): string {
  return new Date().toISOString().split("T")[0];
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const today = getTodayString();
        const todaySessions =
          saved.lastActivityDate === today ? saved.todaySessions ?? 0 : 0;
        setState({
          ...defaultState,
          ...saved,
          todaySessions,
          isOnboarded: saved.isOnboarded ?? false,
        });
      } else {
        setState((prev) => ({ ...prev, isOnboarded: false }));
      }
    } catch {
      setState((prev) => ({ ...prev, isOnboarded: false }));
    }
  };

  const saveData = useCallback(async (newState: AppState) => {
    try {
      const today = getTodayString();
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...newState, lastActivityDate: today })
      );
    } catch {}
  }, []);

  const setUserName = (name: string) => {
    setState((prev) => {
      const next = { ...prev, userName: name };
      saveData(next);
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
      saveData(next);
      return next;
    });
  };

  const updateSettings = (settings: Partial<AppState>) => {
    setState((prev) => {
      const next = { ...prev, ...settings };
      saveData(next);
      return next;
    });
  };

  const setNotificationsEnabled = (enabled: boolean) => {
    setState((prev) => {
      const next = { ...prev, notificationsEnabled: enabled };
      saveData(next);
      return next;
    });
  };

  const setPremium = (val: boolean) => {
    setState((prev) => {
      const next = { ...prev, isPremium: val };
      saveData(next);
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
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];
        if (prev.lastStreakDate === yesterdayStr || prev.lastStreakDate === null) {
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
      saveData(next);
      return next;
    });
  };

  const resetOnboarding = () => {
    setState((prev) => {
      const next = { ...prev, isOnboarded: false };
      saveData(next);
      return next;
    });
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {}
    setState({ ...defaultState, isOnboarded: false });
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
