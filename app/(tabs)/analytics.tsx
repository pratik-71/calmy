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
import { router } from "expo-router";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - 60) / 2;

interface HealthMetric {
  id: string;
  label: string;
  subtitle: string;
  icon: string;
  iconPack: "Ionicons" | "MaterialCommunityIcons";
  direction: "up" | "down";
  unit: string;
  maxValue: number;
  maxSessions: number;
  color: string;
}

const METRICS: HealthMetric[] = [
  {
    id: "cortisol",
    label: "Stress",
    subtitle: "Daily level",
    icon: "lightning-bolt",
    iconPack: "MaterialCommunityIcons",
    direction: "down",
    unit: "%",
    maxValue: 22,
    maxSessions: 50,
    color: "#4CC9F0",
  },
  {
    id: "skin_glow",
    label: "Skin",
    subtitle: "Health glow",
    icon: "sparkles",
    iconPack: "Ionicons",
    direction: "up",
    unit: "%",
    maxValue: 12,
    maxSessions: 40,
    color: "#E06B2F",
  },
  {
    id: "heart_risk",
    label: "Heart",
    subtitle: "Vitality",
    icon: "heart-pulse",
    iconPack: "MaterialCommunityIcons",
    direction: "down",
    unit: "%",
    maxValue: 18,
    maxSessions: 60,
    color: "#FF6347",
  },
  {
    id: "focus",
    label: "Focus",
    subtitle: "Clarity",
    icon: "brain",
    iconPack: "MaterialCommunityIcons",
    direction: "up",
    unit: "%",
    maxValue: 25,
    maxSessions: 50,
    color: "#56CFE1",
  },
  {
    id: "sleep",
    label: "Sleep",
    subtitle: "Rest quality",
    icon: "moon",
    iconPack: "Ionicons",
    direction: "up",
    unit: "%",
    maxValue: 30,
    maxSessions: 50,
    color: "#C77DFF",
  },
  {
    id: "mood",
    label: "Mood",
    subtitle: "Happiness",
    icon: "emoticon-happy",
    iconPack: "MaterialCommunityIcons",
    direction: "up",
    unit: "%",
    maxValue: 35,
    maxSessions: 60,
    color: "#06D6A0",
  },
];

function computeValue(sessions: number, metric: HealthMetric): number {
  const raw = (sessions / metric.maxSessions) * metric.maxValue;
  return Math.min(metric.maxValue, parseFloat(raw.toFixed(1)));
}

function MetricCard({ metric, value }: { metric: HealthMetric; value: number }) {
  const progress = value / metric.maxValue;
  const isUp = metric.direction === "up";

  return (
    <View style={styles.premiumTile}>
      <View style={styles.tileHeader}>
        <View style={[styles.iconWrapper, { backgroundColor: metric.color + "12" }]}>
          {metric.iconPack === "Ionicons" ? (
            <Ionicons name={metric.icon as any} size={20} color={metric.color} />
          ) : (
            <MaterialCommunityIcons name={metric.icon as any} size={20} color={metric.color} />
          )}
        </View>
        <View style={styles.badgePill}>
          <Text style={[styles.badgePillText, { color: metric.color }]}>
            {isUp ? "+" : "-"}{value}%
          </Text>
        </View>
      </View>
      
      <View style={styles.tileBody}>
        <Text style={styles.tileLabelText}>{metric.label}</Text>
        <Text style={styles.tileSubText}>{metric.subtitle}</Text>
      </View>

    </View>
  );
}

function CalmScore({ totalSessions }: { totalSessions: number }) {
  const score = Math.min(100, Math.round((totalSessions / 60) * 100));
  const scoreAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scoreAnim, {
        toValue: score,
        duration: 2000,
        useNativeDriver: false,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      )
    ]).start();
  }, [score]);

  return (
    <View style={styles.heroContainer}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)']}
        style={styles.mainGlassCard}
      >
        <View style={styles.glassContent}>
          <View style={styles.glassLeft}>
         
            
            <Text style={styles.calmTitle}>Calm Score</Text>
            <View style={styles.scoreRowLarge}>
               <Animated.Text style={styles.scoreNumLarge}>
                 {scoreAnim.interpolate({
                   inputRange: [0, 100],
                   outputRange: ["0", "100"],
                 }) as any}
               </Animated.Text>
               <Text style={styles.scoreSymbolLarge}>%</Text>
            </View>
          </View>

          <View style={styles.glassRight}>
             <View style={styles.progressRingContainer}>
                {/* Visual Ring Mockup */}
                <View style={styles.ringBackground} />
                
                <Animated.View style={[styles.ringPulse, { transform: [{ scale: pulseAnim }] }]}>
                   <Ionicons name="heart" size={32} color="#5B9E8F" />
                </Animated.View>
             </View>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

export default function AnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const { totalSessions } = useApp();
  const [selectedCategory, setSelectedCategory] = React.useState("All");

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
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
    ]).start();
  }, []);

  const metricValues = useMemo(
    () =>
      METRICS.reduce(
        (acc, m) => ({ ...acc, [m.id]: computeValue(totalSessions, m) }),
        {} as Record<string, number>
      ),
    [totalSessions]
  );

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0A1210', '#0F1E1A', '#1A332C']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      <ScrollView
        style={styles.scroller}
        contentContainerStyle={{ paddingTop: insets.top + 10 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerArea}>
          <View style={styles.topNav}>
            <View>
              <Text style={styles.mainTitle}>Analytics</Text>
              <Text style={styles.subTitle}>Real-time biometric response</Text>
            </View>
            <Image source={require("@/assets/logo.png")} style={styles.brandIcon} />
          </View>
          <CalmScore totalSessions={totalSessions} />
        </View>

        <Animated.View 
          style={[
            styles.whiteSheet, 
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.sheetHandle} />
          
          <View style={styles.sheetContent}>
            <Text style={styles.sectionHeaderTitle}>Biometric Impact</Text>
            <Text style={styles.sectionHeaderSub}>Estimates based on {totalSessions} total sessions</Text>
          </View>

          <View style={styles.tilesGrid}>
            {METRICS.map((m) => (
              <MetricCard key={m.id} metric={m} value={metricValues[m.id]} />
            ))}
          </View>

          <View style={styles.footerDisclaimer}>
             <Ionicons name="shield-checkmark" size={14} color="#A0B5B0" />
             <Text style={styles.disclaimerContentText}>
               Progress data is processed locally on your device.
             </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0A1210" },
  scroller: { flex: 1 },
  headerArea: { paddingHorizontal: 24, paddingBottom: 24 },
  topNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  mainTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 34,
    color: "#FFFFFF",
    letterSpacing: -1.2,
  },
  subTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "rgba(255,255,255,0.4)",
    marginTop: 2,
  },
  brandIcon: { width: 44, height: 44, opacity: 0.9 },
  heroContainer: { marginTop: 8 },
  mainGlassCard: {
    borderRadius: 40,
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
    padding: 24,
  },
  glassContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  glassLeft: { flex: 1, gap: 4 },
  brandRow: { marginBottom: 8 },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.08)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#FF6347",
    shadowColor: "#FF6347",
    shadowRadius: 4,
    shadowOpacity: 0.8,
  },
  liveText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 1,
  },
  calmTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "rgba(255,255,255,0.5)",
  },
  scoreRowLarge: { flexDirection: "row", alignItems: "baseline", gap: 4 },
  scoreNumLarge: {
    fontFamily: "Inter_700Bold",
    fontSize: 64,
    color: "#FFFFFF",
    letterSpacing: -2,
  },
  scoreSymbolLarge: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 24,
    color: "rgba(255,255,255,0.3)",
  },
  todayStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginTop: 12,
  },
  statMini: { gap: 2 },
  statMiniVal: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#FFFFFF",
  },
  statMiniLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: "rgba(255,255,255,0.4)",
    textTransform: "uppercase",
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  glassRight: {
    alignItems: "center",
    gap: 12,
  },
  progressRingContainer: {
    width: 110,
    height: 110,
    alignItems: "center",
    justifyContent: "center",
    position: 'relative',
  },
  ringBackground: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 55,
    borderWidth: 10,
    borderColor: "rgba(255,255,255,0.05)",
  },
  ringFill: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(91, 158, 143, 0.15)",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  ringPulse: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(91, 158, 143, 0.1)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(91, 158, 143, 0.2)",
  },
  statusMsg: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: "#5B9E8F",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  whiteSheet: {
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
    marginBottom: 20,
  },
  sheetContent: { paddingHorizontal: 28, marginBottom: 24 },
  sectionHeaderTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#1E352F",
    letterSpacing: -0.6,
  },
  sectionHeaderSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "#A0B5B0",
    marginTop: 2,
  },
  tilesGrid: {
    paddingHorizontal: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  premiumTile: {
    width: CARD_WIDTH,
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    padding: 18,
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
  },
  tileHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  badgePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: "rgba(0,0,0,0.03)",
  },
  badgePillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  tileBody: { gap: 1 },
  tileLabelText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: "#1E352F",
    letterSpacing: -0.4,
  },
  tileSubText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#A0B5B0",
  },
  footerDisclaimer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 30,
    marginTop: 40,
    justifyContent: "center",
  },
  disclaimerContentText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: "#A0B5B0",
    textAlign: "center",
  },
});
