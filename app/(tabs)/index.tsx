import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Animated,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function HeroCard() {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.08,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  return (
    <Pressable
      style={({ pressed }) => [
        styles.heroCard,
        pressed && { opacity: 0.93, transform: [{ scale: 0.99 }] },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push("/exercise/deep");
      }}
    >
      <LinearGradient
        colors={["#3D7A6D", "#5B9E8F", "#7DC4B7"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroGradient}
      >
        <View style={styles.heroLeft}>
          <Text style={styles.heroLabel}>Featured</Text>
          <Text style={styles.heroTitle}>Deep Breathing</Text>
          <Text style={styles.heroSub}>Lower cortisol in 5 minutes</Text>
          <View style={styles.heroChip}>
            <Ionicons name="play" size={12} color={Colors.primary} />
            <Text style={styles.heroChipText}>Start session</Text>
          </View>
        </View>
        <View style={styles.heroRight}>
          <Animated.View
            style={[styles.heroCircle3, { transform: [{ scale: pulseAnim }] }]}
          />
          <Animated.View style={styles.heroCircle2} />
          <View style={styles.heroCircle1}>
            <Ionicons name="leaf" size={28} color={Colors.white} />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: readonly [string, string];
  route: string;
}

const ACTIVITIES: ActivityItem[] = [
  {
    id: "calm",
    title: "4-7-8",
    subtitle: "Technique",
    icon: "cloudy-outline",
    colors: Colors.gradients.technique,
    route: "/exercise/calm",
  },
  {
    id: "box",
    title: "Box",
    subtitle: "Breathing",
    icon: "square-outline",
    colors: Colors.gradients.box,
    route: "/exercise/box",
  },
  {
    id: "sounds",
    title: "Relaxing",
    subtitle: "Sounds",
    icon: "musical-notes-outline",
    colors: Colors.gradients.sounds,
    route: "/sounds",
  },
  {
    id: "mindfulness",
    title: "Mindful",
    subtitle: "Exercises",
    icon: "flower-outline",
    colors: Colors.gradients.mindfulness,
    route: "/exercise/mindfulness",
  },
  {
    id: "games",
    title: "Stress",
    subtitle: "Relief Game",
    icon: "game-controller-outline",
    colors: Colors.gradients.games,
    route: "/games",
  },
  {
    id: "progressive",
    title: "Progressive",
    subtitle: "Relaxation",
    icon: "body-outline",
    colors: ["#A89DC8", "#C4BAE0"] as const,
    route: "/exercise/progressive",
  },
];

function ActivityCard({ item }: { item: ActivityItem }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.activityCard,
        pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        router.push(item.route as any);
      }}
    >
      <LinearGradient
        colors={item.colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.activityGradient}
      >
        <View style={styles.activityIconBg}>
          <Ionicons name={item.icon} size={22} color={Colors.white} />
        </View>
        <Text style={styles.activityTitle}>{item.title}</Text>
        <Text style={styles.activitySub}>{item.subtitle}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { userName, todaySessions, currentStreak } = useApp();

  const sessionsNeeded = Math.max(0, 4 - todaySessions);
  const progressWidth = Math.min(1, todaySessions / 4);

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Platform.OS === "web" ? 67 : insets.top + 16,
            paddingBottom: Platform.OS === "web" ? 34 + 84 : 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <View>
            <Text style={styles.greeting}>{getGreeting()},</Text>
            <Text style={styles.userName}>{userName}</Text>
          </View>
          <Pressable
            style={styles.streakBadge}
            onPress={() => router.push("/(tabs)/streaks")}
          >
            <Ionicons name="flame" size={16} color="#F5A23A" />
            <Text style={styles.streakNum}>{currentStreak}</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionQuestion}>How are you feeling today?</Text>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View style={styles.progressLeft}>
              <Text style={styles.progressTitle}>Daily Progress</Text>
              <Text style={styles.progressSub}>
                {todaySessions}/4 sessions complete
              </Text>
            </View>
            <View style={styles.progressCircle}>
              <Text style={styles.progressNum}>{todaySessions}</Text>
              <Text style={styles.progressDen}>/4</Text>
            </View>
          </View>
          <View style={styles.progressBarBg}>
            <Animated.View
              style={[
                styles.progressBarFill,
                { width: `${progressWidth * 100}%` as any },
              ]}
            />
          </View>
          {sessionsNeeded > 0 ? (
            <Text style={styles.progressHint}>
              {sessionsNeeded} more {sessionsNeeded === 1 ? "session" : "sessions"} to earn today's streak
            </Text>
          ) : (
            <View style={styles.progressDone}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
              <Text style={styles.progressDoneText}>Streak earned for today!</Text>
            </View>
          )}
        </View>

        <HeroCard />

        <Text style={styles.sectionTitle}>Activities</Text>
        <View style={styles.activitiesGrid}>
          {ACTIVITIES.map((item) => (
            <ActivityCard key={item.id} item={item} />
          ))}
        </View>

        <View style={styles.tipsCard}>
          <Ionicons name="bulb-outline" size={18} color={Colors.accentYellow} />
          <View style={{ flex: 1 }}>
            <Text style={styles.tipsTitle}>Wellness tip</Text>
            <Text style={styles.tipsText}>
              Even 2 minutes of deep breathing can reduce cortisol levels by up to 30%
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const CARD_WIDTH = (width - 48 - 12) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  userName: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFF5E8",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: "#FFD9A0",
  },
  streakNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: "#D4821A",
  },
  sectionQuestion: {
    fontFamily: "Inter_500Medium",
    fontSize: 17,
    color: Colors.textSecondary,
    marginTop: -4,
  },
  progressCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressLeft: { gap: 2 },
  progressTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  progressSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  progressCircle: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  progressNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.primary,
  },
  progressDen: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: Colors.textMuted,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: Colors.primary,
    borderRadius: 4,
  },
  progressHint: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  progressDone: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  progressDoneText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: Colors.success,
  },
  heroCard: {
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 8,
  },
  heroGradient: {
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    minHeight: 160,
  },
  heroLeft: { flex: 1, gap: 6 },
  heroLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  heroSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  heroChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  heroChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: Colors.primary,
  },
  heroRight: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCircle3: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  heroCircle2: {
    position: "absolute",
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,255,255,0.15)",
  },
  heroCircle1: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
    letterSpacing: -0.2,
    marginBottom: -8,
  },
  activitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  activityCard: {
    width: CARD_WIDTH,
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  activityGradient: {
    padding: 18,
    minHeight: 120,
    justifyContent: "space-between",
  },
  activityIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  activityTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: Colors.white,
    marginTop: 8,
  },
  activitySub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
  },
  tipsCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#FFFBF0",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F5E8C0",
    alignItems: "flex-start",
  },
  tipsTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.text,
    marginBottom: 3,
  },
  tipsText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
});
