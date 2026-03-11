import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getCalendarData(sessionHistory: Array<{ date: string }>) {
  const today = new Date();
  const datesWithSessions = new Set(sessionHistory.map((s) => s.date));

  const weeks: Array<Array<{ date: string; hasSession: boolean; isToday: boolean; inMonth: boolean }>> = [];
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 27);

  let currentWeek: Array<{ date: string; hasSession: boolean; isToday: boolean; inMonth: boolean }> = [];
  const dayOfWeek = startDate.getDay();
  for (let i = 0; i < dayOfWeek; i++) {
    currentWeek.push({ date: "", hasSession: false, isToday: false, inMonth: false });
  }

  for (let i = 0; i < 28; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const dateStr = d.toISOString().split("T")[0];
    const todayStr = today.toISOString().split("T")[0];
    currentWeek.push({
      date: dateStr,
      hasSession: datesWithSessions.has(dateStr),
      isToday: dateStr === todayStr,
      inMonth: true,
    });
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }
  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) {
      currentWeek.push({ date: "", hasSession: false, isToday: false, inMonth: false });
    }
    weeks.push(currentWeek);
  }

  return weeks;
}

function FlameIcon({ size = 60, color = "#F5A23A" }: { size?: number; color?: string }) {
  return (
    <View style={{ alignItems: "center", justifyContent: "center" }}>
      <Ionicons name="flame" size={size} color={color} />
    </View>
  );
}

export default function StreaksScreen() {
  const insets = useSafeAreaInsets();
  const { currentStreak, longestStreak, totalSessions, todaySessions, sessionHistory } =
    useApp();

  const calendarWeeks = useMemo(
    () => getCalendarData(sessionHistory),
    [sessionHistory]
  );

  const streakStatus =
    todaySessions >= 4
      ? "done"
      : todaySessions > 0
      ? "progress"
      : "notStarted";

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Platform.OS === "web" ? 67 : insets.top + 16,
            paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Your Streaks</Text>

        <View style={styles.heroStreak}>
          <LinearGradient
            colors={["#FFF5E8", "#FFEDD0"]}
            style={styles.heroGradient}
          >
            <View style={styles.flameArea}>
              <FlameIcon
                size={80}
                color={currentStreak > 0 ? "#F5A23A" : "#DDDDDD"}
              />
              {currentStreak > 0 && (
                <View style={styles.sparkles}>
                  <Ionicons name="sparkles" size={16} color="#F5D080" style={styles.sparkle1} />
                  <Ionicons name="sparkles" size={12} color="#F5A23A" style={styles.sparkle2} />
                </View>
              )}
            </View>
            <Text style={styles.streakNumber}>{currentStreak}</Text>
            <Text style={styles.streakLabel}>day streak</Text>
            <View
              style={[
                styles.statusBadge,
                streakStatus === "done" && styles.statusBadgeDone,
                streakStatus === "progress" && styles.statusBadgeProgress,
              ]}
            >
              {streakStatus === "done" && (
                <>
                  <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
                  <Text style={[styles.statusText, { color: Colors.success }]}>
                    Streak earned today!
                  </Text>
                </>
              )}
              {streakStatus === "progress" && (
                <>
                  <Ionicons name="hourglass-outline" size={14} color="#D4821A" />
                  <Text style={[styles.statusText, { color: "#D4821A" }]}>
                    {todaySessions}/4 sessions today
                  </Text>
                </>
              )}
              {streakStatus === "notStarted" && (
                <>
                  <Ionicons name="flame-outline" size={14} color={Colors.textMuted} />
                  <Text style={[styles.statusText, { color: Colors.textMuted }]}>
                    Complete 4 sessions to earn streak
                  </Text>
                </>
              )}
            </View>
          </LinearGradient>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="trophy-outline" size={22} color={Colors.accentYellow} />
            <Text style={styles.statNum}>{longestStreak}</Text>
            <Text style={styles.statLabel}>Best streak</Text>
          </View>
          <View style={[styles.statCard, { borderColor: `${Colors.secondary}40` }]}>
            <Ionicons name="checkmark-done-outline" size={22} color={Colors.secondary} />
            <Text style={styles.statNum}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Total sessions</Text>
          </View>
          <View style={[styles.statCard, { borderColor: `${Colors.success}40` }]}>
            <Ionicons name="today-outline" size={22} color={Colors.success} />
            <Text style={styles.statNum}>{todaySessions}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
        </View>

        <View style={styles.calendarCard}>
          <Text style={styles.calendarTitle}>Last 4 weeks</Text>
          <View style={styles.calendarDays}>
            {DAYS.map((d, i) => (
              <Text key={i} style={styles.calendarDayLabel}>{d}</Text>
            ))}
          </View>
          {calendarWeeks.map((week, wi) => (
            <View key={wi} style={styles.calendarWeek}>
              {week.map((day, di) => (
                <View
                  key={di}
                  style={[
                    styles.calendarCell,
                    !day.inMonth && styles.calendarCellEmpty,
                    day.hasSession && styles.calendarCellDone,
                    day.isToday && styles.calendarCellToday,
                  ]}
                >
                  {day.hasSession && !day.isToday && (
                    <Ionicons name="checkmark" size={12} color={Colors.white} />
                  )}
                  {day.isToday && (
                    <View style={styles.calendarTodayDot} />
                  )}
                </View>
              ))}
            </View>
          ))}
          <View style={styles.calendarLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: Colors.primary }]} />
              <Text style={styles.legendText}>Session done</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendBox, { backgroundColor: Colors.border }]} />
              <Text style={styles.legendText}>No session</Text>
            </View>
          </View>
        </View>

        <View style={styles.motivationCard}>
          <LinearGradient
            colors={Colors.gradients.deepBreathing}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.motivationGradient}
          >
            <Ionicons name="heart-outline" size={24} color={Colors.white} />
            <Text style={styles.motivationText}>
              {currentStreak === 0
                ? "Every journey begins with a single breath. Start yours today."
                : currentStreak < 7
                ? "You're building a wonderful habit. Keep breathing, keep growing!"
                : currentStreak < 30
                ? `${currentStreak} days strong! You're becoming a mindfulness pro.`
                : "You're a true wellness champion. Your dedication is inspiring!"}
            </Text>
          </LinearGradient>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  heroStreak: {
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: "#F5A23A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  heroGradient: {
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
  flameArea: {
    position: "relative",
    marginBottom: 4,
  },
  sparkles: {
    position: "absolute",
    top: 0,
    right: -16,
  },
  sparkle1: { position: "absolute", top: -4, right: 0 },
  sparkle2: { position: "absolute", top: 20, right: -10 },
  streakNumber: {
    fontFamily: "Inter_700Bold",
    fontSize: 56,
    color: "#D4821A",
    letterSpacing: -2,
    lineHeight: 60,
  },
  streakLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 18,
    color: "#8B5E1A",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.05)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 8,
  },
  statusBadgeDone: { backgroundColor: `${Colors.success}20` },
  statusBadgeProgress: { backgroundColor: "#FFF0DC" },
  statusText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    borderColor: `${Colors.accentYellow}40`,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    textAlign: "center",
  },
  calendarCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    gap: 12,
  },
  calendarTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
  },
  calendarDays: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  calendarDayLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: Colors.textMuted,
    width: 30,
    textAlign: "center",
  },
  calendarWeek: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  calendarCell: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  calendarCellEmpty: {
    backgroundColor: "transparent",
  },
  calendarCellDone: {
    backgroundColor: Colors.primary,
  },
  calendarCellToday: {
    backgroundColor: Colors.secondary,
  },
  calendarTodayDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.white,
  },
  calendarLegend: {
    flexDirection: "row",
    gap: 20,
    marginTop: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  motivationCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  motivationGradient: {
    padding: 20,
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  motivationText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.white,
    flex: 1,
    lineHeight: 21,
  },
});
