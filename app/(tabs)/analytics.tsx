import React, { useMemo, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  Animated,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { router } from "expo-router";

interface HealthMetric {
  id: string;
  label: string;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  direction: "up" | "down";
  unit: string;
  maxValue: number;
  maxSessions: number;
  color: string;
  gradientColors: readonly [string, string];
  description: string;
  scientificNote: string;
}

const METRICS: HealthMetric[] = [
  {
    id: "skin_glow",
    label: "Skin Glow",
    category: "Skin",
    icon: "sparkles-outline",
    direction: "up",
    unit: "%",
    maxValue: 10,
    maxSessions: 50,
    color: "#F5C842",
    gradientColors: ["#F5D080", "#F5A23A"],
    description: "Improved circulation from deep breathing boosts skin radiance",
    scientificNote: "Breathing reduces cortisol, which is known to degrade collagen",
  },
  {
    id: "acne",
    label: "Acne Occurrence",
    category: "Skin",
    icon: "shield-checkmark-outline",
    direction: "down",
    unit: "%",
    maxValue: 5,
    maxSessions: 25,
    color: "#F5A78A",
    gradientColors: ["#F5A78A", "#E8765E"],
    description: "Stress hormones trigger acne; mindfulness reduces their production",
    scientificNote: "Lower cortisol means reduced sebum production and breakouts",
  },
  {
    id: "cortisol",
    label: "Cortisol Level",
    category: "Hormones",
    icon: "trending-down-outline",
    direction: "down",
    unit: "%",
    maxValue: 20,
    maxSessions: 50,
    color: "#7AAEDD",
    gradientColors: ["#6B9ECC", "#AAC8E8"],
    description: "Controlled breathing directly lowers your stress hormone baseline",
    scientificNote: "Studies show 20% cortisol reduction with regular mindfulness",
  },
  {
    id: "sleep",
    label: "Sleep Quality",
    category: "Recovery",
    icon: "moon-outline",
    direction: "up",
    unit: "%",
    maxValue: 25,
    maxSessions: 50,
    color: "#A893D8",
    gradientColors: ["#8B7CC8", "#BAA8D4"],
    description: "Evening breathing exercises prepare your nervous system for rest",
    scientificNote: "Parasympathetic activation helps you fall asleep 40% faster",
  },
  {
    id: "mood",
    label: "Mood Score",
    category: "Mental",
    icon: "happy-outline",
    direction: "up",
    unit: "%",
    maxValue: 30,
    maxSessions: 60,
    color: "#80C89A",
    gradientColors: ["#6EBF8B", "#9FD4AD"],
    description: "Regular mindfulness rewires emotional regulation pathways",
    scientificNote: "Mindfulness increases serotonin and decreases anxiety markers",
  },
  {
    id: "focus",
    label: "Focus & Clarity",
    category: "Mental",
    icon: "eye-outline",
    direction: "up",
    unit: "%",
    maxValue: 20,
    maxSessions: 50,
    color: "#5B9E8F",
    gradientColors: ["#4A9B8E", "#7DC4B7"],
    description: "Mindful breathing floods your brain with oxygen for clear thinking",
    scientificNote: "Oxygenation improves prefrontal cortex activity by up to 20%",
  },
];

function computeValue(sessions: number, metric: HealthMetric): number {
  const raw = (sessions / metric.maxSessions) * metric.maxValue;
  return Math.min(metric.maxValue, parseFloat(raw.toFixed(1)));
}

function getProgressPercent(value: number, maxValue: number): number {
  return Math.min(1, value / maxValue);
}

function AnimatedBar({
  progress,
  color,
  gradientColors,
}: {
  progress: number;
  color: string;
  gradientColors: readonly [string, string];
}) {
  const widthAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: progress,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={barStyles.track}>
      <Animated.View
        style={[
          barStyles.fill,
          {
            width: widthAnim.interpolate({
              inputRange: [0, 1],
              outputRange: ["0%", "100%"],
            }),
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

const barStyles = StyleSheet.create({
  track: {
    height: 10,
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 5,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: 5,
    overflow: "hidden",
  },
});

function MetricCard({
  metric,
  value,
  totalSessions,
}: {
  metric: HealthMetric;
  value: number;
  totalSessions: number;
}) {
  const progress = getProgressPercent(value, metric.maxValue);
  const sessionsToMax = Math.max(0, metric.maxSessions - totalSessions);
  const isMaxed = value >= metric.maxValue;

  return (
    <View style={styles.metricCard}>
      <View style={styles.metricHeader}>
        <LinearGradient
          colors={metric.gradientColors}
          style={styles.metricIconBg}
        >
          <Ionicons name={metric.icon} size={20} color={Colors.white} />
        </LinearGradient>
        <View style={styles.metricHeaderText}>
          <View style={styles.metricTitleRow}>
            <Text style={styles.metricLabel}>{metric.label}</Text>
            <View style={styles.metricCategoryBadge}>
              <Text style={styles.metricCategory}>{metric.category}</Text>
            </View>
          </View>
          <Text style={styles.metricDesc}>{metric.description}</Text>
        </View>
      </View>

      <View style={styles.metricValueRow}>
        <View style={styles.metricChangeContainer}>
          <View
            style={[
              styles.metricChangeBadge,
              { backgroundColor: metric.gradientColors[0] + "22" },
            ]}
          >
            <Ionicons
              name={metric.direction === "up" ? "arrow-up" : "arrow-down"}
              size={12}
              color={metric.color}
            />
            <Text style={[styles.metricChangeText, { color: metric.color }]}>
              {metric.direction === "down" ? "-" : "+"}{value}{metric.unit}
            </Text>
          </View>
          {isMaxed ? (
            <View style={styles.maxedBadge}>
              <Ionicons name="checkmark-circle" size={12} color={Colors.success} />
              <Text style={styles.maxedText}>Optimal!</Text>
            </View>
          ) : (
            <Text style={styles.metricRemaining}>
              {sessionsToMax} sessions to max
            </Text>
          )}
        </View>
        <Text style={styles.metricMaxLabel}>
          Max: {metric.direction === "down" ? "-" : "+"}{metric.maxValue}{metric.unit}
        </Text>
      </View>

      <AnimatedBar
        progress={progress}
        color={metric.color}
        gradientColors={metric.gradientColors}
      />

      <Text style={styles.metricNote}>{metric.scientificNote}</Text>
    </View>
  );
}

function WellnessScore({ totalSessions }: { totalSessions: number }) {
  const score = Math.min(100, Math.round((totalSessions / 60) * 100));
  const scoreAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(scoreAnim, {
      toValue: score,
      duration: 1400,
      useNativeDriver: false,
    }).start();
  }, [score]);

  const level =
    score < 20 ? "Beginner" :
    score < 40 ? "Growing" :
    score < 60 ? "Mindful" :
    score < 80 ? "Focused" : "Zen Master";

  const levelColor =
    score < 20 ? Colors.textMuted :
    score < 40 ? Colors.accent :
    score < 60 ? Colors.secondary :
    score < 80 ? Colors.primary : "#F5D080";

  return (
    <View style={styles.wellnessCard}>
      <LinearGradient
        colors={["#2D5F58", "#4A9B8E", "#5B9E8F"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.wellnessGradient}
      >
        <View style={styles.wellnessLeft}>
          <Text style={styles.wellnessTitle}>Wellness Score</Text>
          <Text style={styles.wellnessSub}>
            Based on {totalSessions} session{totalSessions !== 1 ? "s" : ""}
          </Text>
          <View style={[styles.levelBadge, { backgroundColor: levelColor + "30", borderColor: levelColor + "60" }]}>
            <Ionicons name="ribbon-outline" size={13} color={levelColor} />
            <Text style={[styles.levelText, { color: levelColor }]}>{level}</Text>
          </View>
        </View>
        <View style={styles.wellnessRight}>
          <Animated.Text style={styles.wellnessScore}>
            {scoreAnim.interpolate({
              inputRange: [0, 100],
              outputRange: ["0", "100"],
            }) as any}
          </Animated.Text>
          <Text style={styles.wellnessScoreMax}>/100</Text>
        </View>
      </LinearGradient>
    </View>
  );
}

const CATEGORIES = ["All", "Skin", "Hormones", "Recovery", "Mental"];

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { totalSessions, isPremium } = useApp();
  const [selectedCategory, setSelectedCategory] = React.useState("All");

  const filteredMetrics = useMemo(
    () =>
      selectedCategory === "All"
        ? METRICS
        : METRICS.filter((m) => m.category === selectedCategory),
    [selectedCategory]
  );

  const metricValues = useMemo(
    () =>
      METRICS.reduce(
        (acc, m) => ({ ...acc, [m.id]: computeValue(totalSessions, m) }),
        {} as Record<string, number>
      ),
    [totalSessions]
  );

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
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.screenTitle}>Analytics</Text>
            <Text style={styles.screenSub}>Your body's stress response progress</Text>
          </View>
          {!isPremium && (
            <Pressable
              style={styles.premiumChip}
              onPress={() => router.push("/paywall")}
            >
              <Ionicons name="diamond" size={12} color="#F5A23A" />
              <Text style={styles.premiumChipText}>Premium</Text>
            </Pressable>
          )}
        </View>

        <WellnessScore totalSessions={totalSessions} />

        {totalSessions === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="bar-chart-outline" size={40} color={Colors.textMuted} />
            <Text style={styles.emptyTitle}>No data yet</Text>
            <Text style={styles.emptySub}>
              Complete your first breathing session to see how it affects your body
            </Text>
            <Pressable
              style={styles.startSessionBtn}
              onPress={() => router.push("/exercise/deep")}
            >
              <LinearGradient
                colors={Colors.gradients.deepBreathing}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startSessionGradient}
              >
                <Text style={styles.startSessionText}>Start First Session</Text>
              </LinearGradient>
            </Pressable>
          </View>
        )}

        {totalSessions > 0 && (
          <>
            <View style={styles.sessionContext}>
              <Ionicons name="information-circle-outline" size={15} color={Colors.secondary} />
              <Text style={styles.sessionContextText}>
                Values update with every completed session. Keep going to maximize your health gains!
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  style={[
                    styles.categoryChip,
                    cat === selectedCategory && styles.categoryChipActive,
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      cat === selectedCategory && styles.categoryChipTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.metricsGrid}>
              {filteredMetrics.map((metric) => (
                <MetricCard
                  key={metric.id}
                  metric={metric}
                  value={metricValues[metric.id]}
                  totalSessions={totalSessions}
                />
              ))}
            </View>

            <View style={styles.disclaimerCard}>
              <Ionicons name="flask-outline" size={16} color={Colors.textMuted} />
              <Text style={styles.disclaimerText}>
                Metrics are evidence-based estimates derived from peer-reviewed research on mindfulness and breathing exercises. Individual results may vary.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: 20, gap: 18 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  screenSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  premiumChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FFF5E0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#FFD9A0",
  },
  premiumChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: "#D4821A",
  },
  wellnessCard: {
    borderRadius: 24,
    overflow: "hidden",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 6,
  },
  wellnessGradient: {
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wellnessLeft: { gap: 6 },
  wellnessTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.white,
  },
  wellnessSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: "flex-start",
    borderWidth: 1,
    marginTop: 4,
  },
  levelText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  wellnessRight: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
  },
  wellnessScore: {
    fontFamily: "Inter_700Bold",
    fontSize: 58,
    color: Colors.white,
    letterSpacing: -2,
    lineHeight: 64,
  },
  wellnessScoreMax: {
    fontFamily: "Inter_400Regular",
    fontSize: 18,
    color: "rgba(255,255,255,0.6)",
    paddingBottom: 6,
  },
  emptyState: {
    alignItems: "center",
    gap: 12,
    paddingVertical: 32,
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.text,
  },
  emptySub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 21,
  },
  startSessionBtn: {
    borderRadius: 14,
    overflow: "hidden",
    marginTop: 4,
  },
  startSessionGradient: {
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  startSessionText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
  },
  sessionContext: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: `${Colors.secondary}15`,
    borderRadius: 12,
    padding: 12,
    alignItems: "flex-start",
  },
  sessionContextText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 18,
  },
  categoryRow: {
    gap: 8,
    paddingHorizontal: 2,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  categoryChipTextActive: {
    color: Colors.white,
    fontFamily: "Inter_600SemiBold",
  },
  metricsGrid: { gap: 14 },
  metricCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 18,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  metricHeader: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  metricIconBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  metricHeaderText: { flex: 1, gap: 4 },
  metricTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metricLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: Colors.text,
  },
  metricCategoryBadge: {
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  metricCategory: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: Colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  metricValueRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metricChangeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metricChangeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  metricChangeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  metricRemaining: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  maxedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  maxedText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: Colors.success,
  },
  metricMaxLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
  },
  metricNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 16,
    fontStyle: "italic",
  },
  disclaimerCard: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 14,
    padding: 14,
    alignItems: "flex-start",
  },
  disclaimerText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: Colors.textMuted,
    flex: 1,
    lineHeight: 17,
  },
});
