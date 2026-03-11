import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

interface ExerciseConfig {
  name: string;
  description: string;
  phases: Array<{ name: string; duration: number; instruction: string }>;
  totalCycles: number;
  gradientColors: readonly [string, string];
  circleColor: string;
}

const EXERCISES: Record<string, ExerciseConfig> = {
  deep: {
    name: "Deep Breathing",
    description: "Activate your parasympathetic nervous system",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Breathe in slowly through your nose" },
      { name: "Hold", duration: 4, instruction: "Hold gently, feel the calm" },
      { name: "Exhale", duration: 8, instruction: "Release slowly through your mouth" },
    ],
    totalCycles: 5,
    gradientColors: ["#2D5F58", "#4A9B8E"],
    circleColor: "#7DC4B7",
  },
  calm: {
    name: "4-7-8 Technique",
    description: "A natural tranquilizer for the nervous system",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Breathe in through your nose" },
      { name: "Hold", duration: 7, instruction: "Hold your breath gently" },
      { name: "Exhale", duration: 8, instruction: "Exhale completely through mouth" },
    ],
    totalCycles: 4,
    gradientColors: ["#2A4A6B", "#4A7AAB"],
    circleColor: "#7AAEDD",
  },
  box: {
    name: "Box Breathing",
    description: "Used by Navy SEALs to stay calm under pressure",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Breathe in steadily" },
      { name: "Hold", duration: 4, instruction: "Hold at the top" },
      { name: "Exhale", duration: 4, instruction: "Breathe out evenly" },
      { name: "Hold", duration: 4, instruction: "Hold at the bottom" },
    ],
    totalCycles: 5,
    gradientColors: ["#3D2A6B", "#6B5AAB"],
    circleColor: "#A893D8",
  },
  mindfulness: {
    name: "Mindful Breathing",
    description: "Anchor yourself to the present moment",
    phases: [
      { name: "Inhale", duration: 4, instruction: "Notice each breath as it enters" },
      { name: "Hold", duration: 2, instruction: "Observe stillness within" },
      { name: "Exhale", duration: 6, instruction: "Let go of tension and thoughts" },
    ],
    totalCycles: 6,
    gradientColors: ["#2E5E3A", "#4E9E6E"],
    circleColor: "#80C89A",
  },
  progressive: {
    name: "Progressive Relaxation",
    description: "Release tension from your entire body",
    phases: [
      { name: "Tense", duration: 5, instruction: "Gently tense your muscles" },
      { name: "Release", duration: 10, instruction: "Let all tension melt away" },
      { name: "Rest", duration: 5, instruction: "Rest and breathe naturally" },
    ],
    totalCycles: 4,
    gradientColors: ["#5E3D2A", "#9E6E4A"],
    circleColor: "#D4A88A",
  },
};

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

  const circleScale = useRef(new Animated.Value(1)).current;
  const circleOpacity = useRef(new Animated.Value(0.6)).current;
  const phaseAnim = useRef(new Animated.Value(1)).current;

  const animateForPhase = useCallback(
    (phaseIdx: number) => {
      const phase = config.phases[phaseIdx];
      const isInhale = phase.name === "Inhale" || phase.name === "Tense";
      const targetScale = isInhale ? 1.7 : phase.name === "Hold" ? 1.7 : 1;
      const targetOpacity = isInhale ? 0.9 : 0.6;

      Animated.parallel([
        Animated.timing(circleScale, {
          toValue: targetScale,
          duration: phase.duration * 1000,
          useNativeDriver: true,
        }),
        Animated.timing(circleOpacity, {
          toValue: targetOpacity,
          duration: phase.duration * 1000,
          useNativeDriver: true,
        }),
      ]).start();

      Animated.sequence([
        Animated.timing(phaseAnim, { toValue: 0, duration: 150, useNativeDriver: true }),
        Animated.timing(phaseAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      ]).start();
    },
    [config.phases, circleScale, circleOpacity, phaseAnim]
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
      if (isCompleteRef.current) {
        clearInterval(countdownInterval);
        return;
      }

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

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(phaseTimeout);
    };
  }, [isActive, currentPhaseIdx, isComplete]);

  useEffect(() => {
    if (!isActive || isComplete) return;
    isActiveRef.current = true;
    const interval = setInterval(() => {
      sessionTimeRef.current += 1;
      setSessionTime((t) => t + 1);
    }, 1000);
    return () => {
      clearInterval(interval);
      isActiveRef.current = false;
    };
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
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 24;
  const progressPercent = completedCycles / config.totalCycles;
  const currentPhase = config.phases[currentPhaseIdx];

  if (isComplete) {
    return (
      <LinearGradient colors={config.gradientColors} style={styles.container}>
        <View style={[styles.inner, { paddingTop: topPad, paddingBottom: botPad }]}>
          <View style={styles.completeContent}>
            <View style={styles.completeBadge}>
              <Ionicons name="checkmark-circle" size={80} color="rgba(255,255,255,0.9)" />
            </View>
            <Text style={styles.completeTitle}>Well done!</Text>
            <Text style={styles.completeSub}>
              You completed {config.totalCycles} cycles of {config.name}
            </Text>
            <View style={styles.completeStats}>
              <View style={styles.completeStatItem}>
                <Text style={styles.completeStatNum}>
                  {Math.floor(sessionTime / 60)}:{(sessionTime % 60).toString().padStart(2, "0")}
                </Text>
                <Text style={styles.completeStatLabel}>Duration</Text>
              </View>
              <View style={[styles.completeStatItem, { borderLeftWidth: 1, borderLeftColor: "rgba(255,255,255,0.3)", paddingLeft: 32 }]}>
                <Text style={styles.completeStatNum}>{config.totalCycles}</Text>
                <Text style={styles.completeStatLabel}>Cycles</Text>
              </View>
            </View>
            <Pressable
              style={({ pressed }) => [
                styles.doneButton,
                pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
              ]}
              onPress={() => router.back()}
            >
              <Text style={styles.doneButtonText}>Return home</Text>
            </Pressable>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[config.gradientColors[0], config.gradientColors[1], config.gradientColors[1] + "CC"] as any}
      style={styles.container}
    >
      <View style={[styles.inner, { paddingTop: topPad, paddingBottom: botPad }]}>
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            onPress={handleEnd}
          >
            <Ionicons name="chevron-down" size={24} color="rgba(255,255,255,0.9)" />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>{config.name}</Text>
            <Text style={styles.headerSub}>{config.description}</Text>
          </View>
          <View style={styles.backBtn} />
        </View>

        <View style={styles.progressBarArea}>
          <View style={styles.progressBg}>
            <View
              style={[
                styles.progressFill,
                { width: `${progressPercent * 100}%` as any },
              ]}
            />
          </View>
          <Text style={styles.progressLabel}>
            {completedCycles}/{config.totalCycles} cycles
          </Text>
        </View>

        <View style={styles.circleArea}>
          <Animated.View
            style={[
              styles.outerRing,
              {
                transform: [{ scale: circleScale }],
                opacity: circleOpacity,
                backgroundColor: config.circleColor,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.midRing,
              {
                transform: [{ scale: circleScale }],
              },
            ]}
          />
          <View style={[styles.innerCircle, { backgroundColor: config.circleColor }]}>
            {isActive ? (
              <Animated.View style={{ opacity: phaseAnim, alignItems: "center" }}>
                <Text style={styles.phaseCountdown}>{countdown}</Text>
                <Text style={styles.phaseName}>{currentPhase.name}</Text>
              </Animated.View>
            ) : (
              <Ionicons name="leaf" size={36} color={Colors.white} />
            )}
          </View>
        </View>

        {isActive && (
          <Animated.View style={[styles.instructionBox, { opacity: phaseAnim }]}>
            <Text style={styles.instructionText}>{currentPhase.instruction}</Text>
          </Animated.View>
        )}

        {!isActive && !isComplete && (
          <View style={styles.readyBox}>
            <Text style={styles.readyTitle}>Ready to begin?</Text>
            <Text style={styles.readyText}>
              Find a comfortable position and prepare for {config.totalCycles} cycles
            </Text>
          </View>
        )}

        <View style={styles.controls}>
          {!isActive ? (
            <Pressable
              style={({ pressed }) => [
                styles.startButton,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
              onPress={handleStart}
            >
              <Ionicons name="play" size={24} color={config.gradientColors[0]} />
              <Text style={[styles.startText, { color: config.gradientColors[0] }]}>
                {completedCycles > 0 ? "Resume" : "Begin Session"}
              </Text>
            </Pressable>
          ) : (
            <View style={styles.activeControls}>
              <Pressable
                style={({ pressed }) => [styles.pauseButton, pressed && { opacity: 0.7 }]}
                onPress={handlePause}
              >
                <Ionicons name="pause" size={22} color="rgba(255,255,255,0.8)" />
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.endButton, pressed && { opacity: 0.7 }]}
                onPress={handleEnd}
              >
                <Text style={styles.endText}>End session</Text>
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 20,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center", gap: 3 },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: Colors.white,
    letterSpacing: -0.2,
  },
  headerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
  },
  progressBarArea: {
    width: "100%",
    gap: 6,
    marginBottom: 20,
  },
  progressBg: {
    height: 5,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 3,
  },
  progressLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    textAlign: "right",
  },
  circleArea: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  outerRing: {
    position: "absolute",
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: width * 0.35,
  },
  midRing: {
    position: "absolute",
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: width * 0.275,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  innerCircle: {
    width: width * 0.42,
    height: width * 0.42,
    borderRadius: width * 0.21,
    alignItems: "center",
    justifyContent: "center",
    opacity: 0.9,
  },
  phaseCountdown: {
    fontFamily: "Inter_700Bold",
    fontSize: 56,
    color: Colors.white,
    letterSpacing: -2,
    lineHeight: 60,
  },
  phaseName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "rgba(255,255,255,0.9)",
    letterSpacing: 0.5,
  },
  instructionBox: {
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginBottom: 20,
    width: "100%",
  },
  instructionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.9)",
    textAlign: "center",
    lineHeight: 22,
  },
  readyBox: {
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
    paddingHorizontal: 20,
  },
  readyTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: Colors.white,
  },
  readyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    lineHeight: 21,
  },
  controls: {
    width: "100%",
    alignItems: "center",
  },
  startButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 36,
    paddingVertical: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  startText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  activeControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  pauseButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  endButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },
  endText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "rgba(255,255,255,0.8)",
  },
  completeContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  completeBadge: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  completeTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 34,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  completeSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center",
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  completeStats: {
    flexDirection: "row",
    gap: 32,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingHorizontal: 32,
    paddingVertical: 20,
    marginTop: 8,
  },
  completeStatItem: { alignItems: "center", gap: 4 },
  completeStatNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.white,
  },
  completeStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.7)",
  },
  doneButton: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    paddingHorizontal: 48,
    paddingVertical: 18,
    marginTop: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  doneButtonText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: Colors.primary,
  },
});
