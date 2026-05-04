import React, { useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Animated,
  Pressable,
  Image,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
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

function StatTile({ label, value, icon, color }: { label: string; value: string | number; icon: any; color: string }) {
  return (
    <View style={styles.statTile}>
      <View style={[styles.statIconBg, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

export default function StreaksScreen() {
  const insets = useSafeAreaInsets();
  const { currentStreak, longestStreak, totalSessions, todaySessions, sessionHistory } = useApp();
  
  const calendarWeeks = useMemo(() => getCalendarData(sessionHistory), [sessionHistory]);
  
  const flameAnim = useRef(new Animated.Value(1)).current;
  const scoreAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scoreAnim, {
        toValue: currentStreak,
        duration: 1500,
        useNativeDriver: false,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 20,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(flameAnim, { toValue: 1.1, duration: 1000, useNativeDriver: true }),
          Animated.timing(flameAnim, { toValue: 1, duration: 1000, useNativeDriver: true }),
        ])
      )
    ]).start();
  }, [currentStreak]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0A1210', '#1A332C', '#F5A23A']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 2 }}
      />
      
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingTop: insets.top + 10 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>Consistency</Text>
              <Text style={styles.headerSub}>Your mindfulness journey</Text>
            </View>
            <Image source={require("@/assets/logo.png")} style={styles.brandLogo} />
          </View>

          <View style={styles.sleekHero}>
            <LinearGradient
               colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)']}
               style={styles.heroGlass}
            >
               <View style={styles.heroLeft}>
                  <View style={styles.flameCircle}>
                     <Animated.View style={{ transform: [{ scale: flameAnim }] }}>
                        <Ionicons 
                          name="flame" 
                          size={40} 
                          color={currentStreak > 0 ? "#F5A23A" : "rgba(255,255,255,0.15)"} 
                        />
                     </Animated.View>
                  </View>
                  <View>
                     <Animated.Text style={styles.heroNum}>
                        {scoreAnim.interpolate({
                          inputRange: [0, 100],
                          outputRange: ["0", "100"],
                        }) as any}
                     </Animated.Text>
                     <Text style={styles.heroUnit}>Day Streak</Text>
                  </View>
               </View>
            </LinearGradient>
          </View>
        </View>

        <Animated.View 
          style={[
            styles.sheet, 
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.sheetHandle} />
          
          <View style={styles.statsRow}>
             <StatTile label="Record" value={longestStreak} icon="trophy-outline" color="#F5A23A" />
             <StatTile label="Total" value={totalSessions} icon="checkmark-done-outline" color="#5B9E8F" />
          </View>

          <View style={styles.calendarSection}>
            <View style={styles.sectionHeader}>
               <Text style={styles.sectionTitle}>Activity Map</Text>
               <View style={styles.todayChip}>
                  <Text style={styles.todayChipText}>Today is Active</Text>
               </View>
            </View>
            
            <View style={styles.calendarCard}>
              <View style={styles.dayLabels}>
                {DAYS.map((d, i) => (
                  <Text key={i} style={styles.dayLabel}>{d}</Text>
                ))}
              </View>
              {calendarWeeks.map((week, wi) => (
                <View key={wi} style={styles.calendarWeek}>
                  {week.map((day, di) => (
                    <View
                      key={di}
                      style={[
                        styles.calendarCell,
                        !day.inMonth && styles.cellEmpty,
                        day.hasSession && styles.cellActive,
                        day.isToday && styles.cellToday,
                      ]}
                    >
                      {day.hasSession && (
                        <View style={styles.cellDot} />
                      )}
                    </View>
                  ))}
                </View>
              ))}
            </View>
            
            <View style={styles.legend}>
               <View style={styles.legendItem}>
                  <View style={[styles.legendBox, { backgroundColor: "#5B9E8F" }]} />
                  <Text style={styles.legendText}>Session</Text>
               </View>
               <View style={styles.legendItem}>
                  <View style={[styles.legendBox, { backgroundColor: "#F2F7F5" }]} />
                  <Text style={styles.legendText}>Empty</Text>
               </View>
            </View>
          </View>

          <View style={styles.motivationContainer}>
             <LinearGradient
                colors={['#1E352F', '#0F1E1A']}
                style={styles.motivationCard}
             >
                <View style={styles.motivationContent}>
                   <MaterialCommunityIcons name="heart-pulse" size={24} color="#F5A23A" />
                   <Text style={styles.motivationText}>
                      Every day you show up for yourself is a victory. Keep it up!
                   </Text>
                </View>
             </LinearGradient>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A1210" },
  scroll: { flex: 1 },
  header: { paddingHorizontal: 24, paddingBottom: 20 },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  headerSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: "rgba(255,255,255,0.4)",
    marginTop: 2,
  },
  brandLogo: { width: 44, height: 44, opacity: 0.9, borderRadius: 10 },
  sleekHero: { marginTop: 10 },
  heroGlass: {
    borderRadius: 30,
    borderWidth: 1.2,
    borderColor: "rgba(255,255,255,0.08)",
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
  },
  heroLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  flameCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.05)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  heroNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: "#FFFFFF",
    letterSpacing: -1,
  },
  heroUnit: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "rgba(255,255,255,0.4)",
    marginTop: -2,
  },
  heroRight: {},
  heroStatus: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  heroStatusText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    paddingTop: 12,
    paddingBottom: 100,
    flex: 1,
    minHeight: SCREEN_HEIGHT * 0.7,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    backgroundColor: "rgba(0,0,0,0.06)",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 30,
  },
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 32,
  },
  statTile: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
  },
  statIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#1E352F",
  },
  statLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: "#A0B5B0",
    textTransform: "uppercase",
  },
  calendarSection: { paddingHorizontal: 24, marginBottom: 32 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#1E352F",
    letterSpacing: -0.5,
  },
  todayChip: {
    backgroundColor: "rgba(91, 158, 143, 0.1)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  todayChipText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: "#5B9E8F",
    textTransform: "uppercase",
  },
  calendarCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
    gap: 12,
  },
  dayLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  dayLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: "#A0B5B0",
    width: 32,
    textAlign: "center",
  },
  calendarWeek: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  calendarCell: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#F2F7F5",
    alignItems: "center",
    justifyContent: "center",
  },
  cellEmpty: { backgroundColor: "transparent" },
  cellActive: {
    backgroundColor: "#5B9E8F",
  },
  cellToday: {
    borderWidth: 2,
    borderColor: "#F5A23A",
  },
  cellDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FFFFFF",
  },
  legend: {
    flexDirection: "row",
    gap: 20,
    marginTop: 16,
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendBox: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#A0B5B0",
  },
  motivationContainer: { paddingHorizontal: 24 },
  motivationCard: {
    borderRadius: 32,
    overflow: "hidden",
    padding: 20,
  },
  motivationContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  motivationText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "#FFFFFF",
    flex: 1,
    lineHeight: 22,
  },
});
