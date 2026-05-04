import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
  Dimensions,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const CIRCLE_SIZE = SCREEN_WIDTH * 0.62;

interface ExerciseConfig {
  name: string;
  tagline: string;
  phases: Array<{ name: string; duration: number; instruction: string }>;
  totalCycles: number;
  gradientColors: readonly [string, string, string];
  glowColor: string;
  circleInner: string;
}

const EXERCISES: Record<string, ExerciseConfig> = {
  deep: {
    name: "Deep Breathing",
    tagline: "Activate your calm",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Breathe in slowly through your nose" },
      { name: "Hold", duration: 4, instruction: "Hold gently, feel the stillness" },
      { name: "Exhale", duration: 8, instruction: "Release slowly through your mouth" },
    ],
    totalCycles: 3,
    gradientColors: ["#1A3A35", "#2D5F58", "#3D7A6D"],
    glowColor: "#4A9B8E",
    circleInner: "#5BC4B3",
  },
  box: {
    name: "Box Breathing",
    tagline: "Calm under pressure",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Breathe in steadily" },
      { name: "Hold", duration: 4, instruction: "Hold at the top" },
      { name: "Exhale", duration: 4, instruction: "Breathe out evenly" },
      { name: "Hold", duration: 4, instruction: "Hold at the bottom" },
    ],
    totalCycles: 3,
    gradientColors: ["#1E1240", "#3D2A6B", "#5549A0"],
    glowColor: "#7B6DC8",
    circleInner: "#9B8FE0",
  },
  mindfulness: {
    name: "Mindful Breathing",
    tagline: "Anchor to the present",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Notice each breath as it enters" },
      { name: "Hold", duration: 4, instruction: "Observe stillness within" },
      { name: "Exhale", duration: 6, instruction: "Let go of tension and thoughts" },
    ],
    totalCycles: 3,
    gradientColors: ["#12301A", "#2E5E3A", "#4A8C5E"],
    glowColor: "#5EAC76",
    circleInner: "#7AC88E",
  },
  progressive: {
    name: "Progressive Relax",
    tagline: "Release body tension",
    phases: [
      { name: "Tense", duration: 5, instruction: "Gently tense your muscles" },
      { name: "Release", duration: 10, instruction: "Let all tension melt away" },
      { name: "Rest", duration: 5, instruction: "Rest and breathe naturally" },
    ],
    totalCycles: 3,
    gradientColors: ["#2E1A0E", "#5E3D2A", "#8A6040"],
    glowColor: "#B08060",
    circleInner: "#D4A882",
  },
};

// Ambient floating orb
function AmbientOrb({ delay, color }: { delay: number; color: string }) {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, { toValue: 1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(floatAnim, { toValue: 0, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ])
      ).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(opacityAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
          Animated.timing(opacityAnim, { toValue: 0.3, duration: 3000, useNativeDriver: true }),
        ])
      ).start();
    }, delay);
  }, []);

  const translateY = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -24] });

  return (
    <Animated.View
      style={{
        position: "absolute",
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: color,
        opacity: opacityAnim,
        transform: [{ translateY }],
      }}
    />
  );
}

export default function ExerciseScreen() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const insets = useSafeAreaInsets();
  const { recordSession } = useApp();

  const config = EXERCISES[type ?? "deep"] ?? EXERCISES.deep;

  const [isActive, setIsActive] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const [countdown, setCountdown] = useState(config.phases[0].duration);
  const [completedCycles, setCompletedCycles] = useState(0);
  const [sessionTime, setSessionTime] = useState(0);

  const completedCyclesRef = useRef(0);
  const sessionTimeRef = useRef(0);
  const isCompleteRef = useRef(false);
  const isActiveRef = useRef(false);

  // Main breathing circle
  const circleScale = useRef(new Animated.Value(0.7)).current;
  const circleOpacity = useRef(new Animated.Value(0.5)).current;
  // Glow ring
  const glowScale = useRef(new Animated.Value(0.85)).current;
  const glowOpacity = useRef(new Animated.Value(0.3)).current;
  // Outer pulse ring
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.15)).current;
  // Phase text fade
  const phaseAnim = useRef(new Animated.Value(1)).current;
  // Idle heartbeat
  const idleAnim = useRef(new Animated.Value(1)).current;

  // Idle animation when not active
  useEffect(() => {
    if (isActive || isComplete) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(idleAnim, { toValue: 1.04, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(idleAnim, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [isActive, isComplete]);

  const animateForPhase = useCallback(
    (phaseIdx: number) => {
      const phase = config.phases[phaseIdx];
      const isInhale = phase.name === "Inhale" || phase.name === "Tense";
      const isExhale = phase.name === "Exhale" || phase.name === "Release";

      let targetScale = 0.85;
      if (isInhale) targetScale = 1.18;
      else if (isExhale) targetScale = 0.7;
      else if (phaseIdx > 0) {
        const prevPhase = config.phases[phaseIdx - 1];
        const prevWasInhale = prevPhase.name === "Inhale" || prevPhase.name === "Tense";
        targetScale = prevWasInhale ? 1.18 : 0.7;
      }

      const dur = phase.duration * 1000;

      Animated.parallel([
        Animated.timing(circleScale, { toValue: targetScale, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(circleOpacity, { toValue: isInhale ? 0.95 : 0.55, duration: dur, useNativeDriver: true }),
        Animated.timing(glowScale, { toValue: isInhale ? 1.3 : 0.9, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(glowOpacity, { toValue: isInhale ? 0.5 : 0.15, duration: dur, useNativeDriver: true }),
        Animated.timing(pulseScale, { toValue: isInhale ? 1.5 : 1.0, duration: dur, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulseOpacity, { toValue: isInhale ? 0.25 : 0.0, duration: dur, useNativeDriver: true }),
      ]).start();

      Animated.sequence([
        Animated.timing(phaseAnim, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.timing(phaseAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
      ]).start();
    },
    [config.phases]
  );

  useEffect(() => {
    if (!isActive || isComplete) return;

    const phase = config.phases[currentPhaseIdx];
    setCountdown(phase.duration);
    animateForPhase(currentPhaseIdx);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const countdownInterval = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    const phaseTimeout = setTimeout(() => {
      if (isCompleteRef.current) { clearInterval(countdownInterval); return; }

      const nextPhaseIdx = (currentPhaseIdx + 1) % config.phases.length;
      const isEndOfCycle = nextPhaseIdx === 0;

      if (isEndOfCycle) {
        completedCyclesRef.current += 1;
        setCompletedCycles(completedCyclesRef.current);

        if (completedCyclesRef.current >= config.totalCycles) {
          isCompleteRef.current = true;
          isActiveRef.current = false;
          setIsComplete(true);
          setIsActive(false);
          recordSession(type ?? "deep", sessionTimeRef.current);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          clearInterval(countdownInterval);
          return;
        }
      }

      setCurrentPhaseIdx(nextPhaseIdx);
      clearInterval(countdownInterval);
    }, phase.duration * 1000);

    return () => { clearInterval(countdownInterval); clearTimeout(phaseTimeout); };
  }, [isActive, currentPhaseIdx, isComplete]);

  useEffect(() => {
    if (!isActive || isComplete) return;
    isActiveRef.current = true;
    const interval = setInterval(() => {
      sessionTimeRef.current += 1;
      setSessionTime((t) => t + 1);
    }, 1000);
    return () => { clearInterval(interval); isActiveRef.current = false; };
  }, [isActive, isComplete]);

  const handleStart = () => {
    isCompleteRef.current = false;
    completedCyclesRef.current = 0;
    sessionTimeRef.current = 0;
    setIsActive(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handlePause = () => {
    setIsActive((prev) => !prev);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleEnd = () => {
    if (sessionTimeRef.current > 10) {
      recordSession(type ?? "deep", sessionTimeRef.current);
    }
    router.back();
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 28;
  const progressPercent = completedCycles / config.totalCycles;
  const currentPhase = config.phases[currentPhaseIdx];

  // ─── Completion Screen ───────────────────────────────────────────────
  if (isComplete) {
    const mins = Math.floor(sessionTime / 60);
    const secs = (sessionTime % 60).toString().padStart(2, "0");
    return (
      <LinearGradient colors={config.gradientColors} style={{ flex: 1 }}>
        <View style={[styles.completeContainer, { paddingTop: topPad, paddingBottom: botPad }]}>

          {/* Badge */}
          <View style={styles.completeBadgeWrap}>
            <View style={[styles.completeBadgeGlow, { backgroundColor: config.glowColor + "40" }]} />
            <View style={[styles.completeBadgeCircle, { backgroundColor: config.glowColor + "30", borderColor: config.glowColor + "60" }]}>
              <Ionicons name="checkmark" size={44} color="rgba(255,255,255,0.95)" />
            </View>
          </View>

          <Text style={styles.completedLabel}>Session complete</Text>
          <Text style={styles.completedTitle}>Well done 🌿</Text>
          <Text style={styles.completedSub}>
            You completed {config.totalCycles} cycles of{"\n"}{config.name}
          </Text>

          {/* Stats */}
          <View style={styles.completeStatsRow}>
            <View style={styles.completeStatBox}>
              <Text style={styles.completeStatNum}>{mins}:{secs}</Text>
              <Text style={styles.completeStatLabel}>Duration</Text>
            </View>
            <View style={[styles.completeStatBox, styles.completeStatDivider]}>
              <Text style={styles.completeStatNum}>{config.totalCycles}</Text>
              <Text style={styles.completeStatLabel}>Cycles</Text>
            </View>
            <View style={styles.completeStatBox}>
              <Text style={styles.completeStatNum}>{config.phases.length}</Text>
              <Text style={styles.completeStatLabel}>Phases</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [styles.doneButton, pressed && { opacity: 0.88, transform: [{ scale: 0.97 }] }]}
            onPress={() => router.back()}
          >
            <Text style={[styles.doneButtonText, { color: config.gradientColors[1] }]}>Return home</Text>
          </Pressable>
        </View>
      </LinearGradient>
    );
  }

  // ─── Main Exercise Screen ────────────────────────────────────────────
  return (
    <LinearGradient colors={config.gradientColors} style={{ flex: 1 }}>
      <View style={[styles.inner, { paddingTop: topPad, paddingBottom: botPad }]}>

        {/* Header */}
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
            onPress={handleEnd}
          >
            <Ionicons name="chevron-down" size={22} color="rgba(255,255,255,0.85)" />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>{config.name}</Text>
            <Text style={styles.headerTagline}>{config.tagline}</Text>
          </View>
          <View style={styles.backBtn} />
        </View>

        {/* Cycle dots */}
        <View style={styles.dotsRow}>
          {Array.from({ length: config.totalCycles }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i < completedCycles && { backgroundColor: "rgba(255,255,255,0.9)", transform: [{ scale: 1.2 }] },
                i === completedCycles && isActive && { backgroundColor: "rgba(255,255,255,0.5)" },
              ]}
            />
          ))}
        </View>

        {/* Progress bar */}
        <View style={styles.progressBarWrap}>
          <View style={styles.progressBg}>
            <Animated.View style={[styles.progressFill, { width: `${progressPercent * 100}%` as any }]} />
          </View>
          <Text style={styles.progressLabel}>{completedCycles}/{config.totalCycles}</Text>
        </View>

        {/* Breathing Circle */}
        <View style={styles.circleArea}>
          {/* Ambient orbs */}
          <View style={{ position: "absolute", left: -30, top: 10, opacity: 0.12 }}>
            <AmbientOrb delay={0} color={config.glowColor} />
          </View>
          <View style={{ position: "absolute", right: -20, bottom: 20, opacity: 0.1 }}>
            <AmbientOrb delay={1500} color={config.glowColor} />
          </View>

          {/* Outer pulse ring */}
          <Animated.View
            style={[
              styles.pulseRing,
              {
                width: CIRCLE_SIZE * 1.45,
                height: CIRCLE_SIZE * 1.45,
                borderRadius: (CIRCLE_SIZE * 1.45) / 2,
                borderColor: config.glowColor + "50",
                transform: [{ scale: isActive ? pulseScale : idleAnim }],
                opacity: isActive ? pulseOpacity : 0.08,
              },
            ]}
          />

          {/* Glow ring */}
          <Animated.View
            style={[
              styles.glowRing,
              {
                width: CIRCLE_SIZE * 1.18,
                height: CIRCLE_SIZE * 1.18,
                borderRadius: (CIRCLE_SIZE * 1.18) / 2,
                backgroundColor: config.glowColor,
                transform: [{ scale: isActive ? glowScale : idleAnim }],
                opacity: isActive ? glowOpacity : 0.18,
              },
            ]}
          />

          {/* Mid translucent ring */}
          <Animated.View
            style={[
              styles.midRing,
              {
                width: CIRCLE_SIZE,
                height: CIRCLE_SIZE,
                borderRadius: CIRCLE_SIZE / 2,
                borderColor: config.glowColor + "80",
                transform: [{ scale: isActive ? circleScale : idleAnim }],
                opacity: isActive ? circleOpacity : 0.6,
              },
            ]}
          />

          {/* Inner solid circle */}
          <Animated.View
            style={[
              styles.innerCircle,
              {
                width: CIRCLE_SIZE * 0.65,
                height: CIRCLE_SIZE * 0.65,
                borderRadius: (CIRCLE_SIZE * 0.65) / 2,
                backgroundColor: config.circleInner + "CC",
                transform: [{ scale: isActive ? circleScale : idleAnim }],
              },
            ]}
          >
            {isActive ? (
              <Animated.View style={{ opacity: phaseAnim, alignItems: "center", gap: 4 }}>
                <Text style={styles.countdownNum}>{countdown}</Text>
                <Text style={styles.phaseName}>{currentPhase.name}</Text>
              </Animated.View>
            ) : (
              <Ionicons name="leaf" size={32} color="rgba(255,255,255,0.85)" />
            )}
          </Animated.View>
        </View>

        {/* Instruction / Ready box */}
        {isActive ? (
          <Animated.View style={[styles.instructionBox, { opacity: phaseAnim }]}>
            <Text style={styles.instructionText}>{currentPhase.instruction}</Text>
          </Animated.View>
        ) : !isActive && !isComplete ? (
          <View style={styles.readyBox}>
            <Text style={styles.readyTitle}>Ready when you are</Text>
            <Text style={styles.readyText}>
              {config.totalCycles} gentle cycles · {config.phases.map(p => p.duration).reduce((a, b) => a + b, 0) * config.totalCycles}s total
            </Text>
          </View>
        ) : null}

        {/* Controls */}
        <View style={styles.controls}>
          {!isActive ? (
            <Pressable
              style={({ pressed }) => [
                styles.startButton,
                pressed && { opacity: 0.88, transform: [{ scale: 0.96 }] },
              ]}
              onPress={handleStart}
            >
              <View style={[styles.startIconCircle, { backgroundColor: config.gradientColors[1] }]}>
                <Ionicons name="play" size={20} color="white" style={{ marginLeft: 2 }} />
              </View>
              <Text style={[styles.startText, { color: config.gradientColors[1] }]}>
                {completedCycles > 0 ? "Continue" : "Begin Session"}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.activeControls}>
              <Pressable
                style={({ pressed }) => [styles.pauseButton, pressed && { opacity: 0.65 }]}
                onPress={handlePause}
              >
                <Ionicons name="pause" size={20} color="rgba(255,255,255,0.85)" />
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.endButton, pressed && { opacity: 0.65 }]}
                onPress={handleEnd}
              >
                <Text style={styles.endText}>End</Text>
              </Pressable>
            </View>
          )}
        </View>

      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 18,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center", gap: 2 },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: "rgba(255,255,255,0.95)",
    letterSpacing: -0.2,
  },
  headerTagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 0.2,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  progressBarWrap: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  progressBg: {
    flex: 1,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.65)",
    borderRadius: 2,
  },
  progressLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    color: "rgba(255,255,255,0.5)",
    minWidth: 28,
    textAlign: "right",
  },
  circleArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  pulseRing: {
    position: "absolute",
    borderWidth: 1.5,
  },
  glowRing: {
    position: "absolute",
  },
  midRing: {
    position: "absolute",
    borderWidth: 2,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  innerCircle: {
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 10,
  },
  countdownNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 62,
    color: "rgba(255,255,255,0.95)",
    letterSpacing: -3,
    lineHeight: 64,
  },
  phaseName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  instructionBox: {
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 18,
    paddingHorizontal: 22,
    paddingVertical: 14,
    marginBottom: 20,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  instructionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.88)",
    textAlign: "center",
    lineHeight: 22,
  },
  readyBox: {
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  readyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: "rgba(255,255,255,0.9)",
  },
  readyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
  },
  controls: {
    width: "100%",
    alignItems: "center",
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderRadius: 28,
    paddingHorizontal: 32,
    paddingVertical: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  startIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  startText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  activeControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  pauseButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.25)",
  },
  endButton: {
    paddingHorizontal: 26,
    paddingVertical: 16,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  endText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "rgba(255,255,255,0.7)",
  },

  // ─── Completion ─────────
  completeContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 14,
  },
  completeBadgeWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  completeBadgeGlow: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  completeBadgeCircle: {
    width: 110,
    height: 110,
    borderRadius: 55,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
  },
  completedLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  completedTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 38,
    color: "rgba(255,255,255,0.97)",
    letterSpacing: -0.5,
  },
  completedSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    lineHeight: 23,
  },
  completeStatsRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 22,
    paddingHorizontal: 10,
    paddingVertical: 20,
    marginTop: 8,
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
  },
  completeStatBox: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  completeStatDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  completeStatNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "rgba(255,255,255,0.95)",
    letterSpacing: -0.5,
  },
  completeStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  doneButton: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 22,
    paddingHorizontal: 52,
    paddingVertical: 18,
    marginTop: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  doneButtonText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
});
