import React, { useState, useRef, useEffect, useCallback } from "react";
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
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";
// Safely load expo-av — if native module isn't linked yet, audio is silently disabled
let ExpoAudio: typeof import("expo-av").Audio | null = null;
try {
  ExpoAudio = require("expo-av").Audio;
} catch (_) {}

const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;
const BUBBLE_SIZE = 60;
const NUM_BUBBLES = 20;
const GOAL = 100;

const BUBBLE_COLORS = [
  ["#4FD1C5", "#285E61"], // Teal
  ["#9F7AEA", "#553C9A"], // Purple
  ["#F687B3", "#9B2C2C"], // Pink/Red
  ["#63B3ED", "#2B6CB0"], // Blue
  ["#F6AD55", "#9C4221"], // Orange
  ["#68D391", "#276749"], // Green
];

// Particle angles for burst effect
const PARTICLE_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];

function generateBubble(id: number, startTop: number) {
  const colorPair = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
  const x = Math.random() * (SCREEN_WIDTH - BUBBLE_SIZE - 40) + 20;
  const speed = 2000 + Math.random() * 3000;
  const size = BUBBLE_SIZE * (0.7 + Math.random() * 0.6);
  const wobble = (Math.random() - 0.5) * 40;
  const startTopVal = startTop;

  return { id, x, startTop: startTopVal, speed, size, colorPair, wobble, popped: false };
}

interface Bubble {
  id: number;
  x: number;
  startTop: number;
  speed: number;
  size: number;
  colorPair: string[];
  wobble: number;
  popped: boolean;
}

interface PopEffect {
  id: number;
  x: number;
  y: number;
  color: string;
}

// Floating cortisol label
function CortisolLabel({ x, y, id, onDone }: { x: number; y: number; id: number; onDone: (id: number) => void }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: -80, duration: 1200, useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
        Animated.delay(600),
        Animated.timing(opacity, { toValue: 0, duration: 450, useNativeDriver: true }),
      ]),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 14 }),
    ]).start(() => onDone(id));
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.cortisolLabel,
        { left: x - 60, top: y - 20, transform: [{ translateY }, { scale }], opacity },
      ]}
    >
      <Text style={styles.cortisolText}>✨ -1% stress</Text>
    </Animated.View>
  );
}

// Single particle for burst
function Particle({ angle, color, onDone }: { angle: number; color: string; onDone: () => void }) {
  const translate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const rad = (angle * Math.PI) / 180;
  const distance = 30 + Math.random() * 25;
  const dx = Math.cos(rad) * distance;
  const dy = Math.sin(rad) * distance;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translate, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start(onDone);
  }, []);

  const tx = translate.interpolate({ inputRange: [0, 1], outputRange: [0, dx] });
  const ty = translate.interpolate({ inputRange: [0, 1], outputRange: [0, dy] });

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: "absolute",
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: color,
        opacity,
        transform: [{ translateX: tx }, { translateY: ty }],
      }}
    />
  );
}

// Burst effect at pop location
function BurstEffect({ effect, onDone }: { effect: PopEffect; onDone: (id: number) => void }) {
  const [done, setDone] = useState(0);
  const total = PARTICLE_ANGLES.length;
  const color = effect.color;

  const handleParticleDone = useCallback(() => {
    setDone((d) => d + 1);
  }, []);

  useEffect(() => {
    if (done >= total) {
      onDone(effect.id);
    }
  }, [done, total, onDone, effect.id]);

  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: effect.x, top: effect.y }}
    >
      {PARTICLE_ANGLES.map((angle, i) => (
        <Particle key={i} angle={angle} color={color} onDone={handleParticleDone} />
      ))}
    </View>
  );
}

function BubbleComponent({
  bubble,
  onPop,
}: {
  bubble: Bubble;
  onPop: (id: number, x: number, y: number, color: string) => void;
}) {
  const translateY = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const poppedRef = useRef(false);

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: -(bubble.startTop + bubble.size),
      duration: bubble.speed,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(translateX, {
          toValue: bubble.wobble,
          duration: bubble.speed / 4,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -bubble.wobble,
          duration: bubble.speed / 4,
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: 0,
          duration: bubble.speed / 4,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePop = () => {
    if (poppedRef.current) return;
    poppedRef.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.parallel([
      Animated.timing(scale, { toValue: 1.8, duration: 120, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 120, useNativeDriver: true }),
    ]).start(() =>
      onPop(bubble.id, bubble.x + bubble.size / 2, bubble.startTop, bubble.colorPair[0])
    );
  };

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: bubble.size,
          height: bubble.size,
          borderRadius: bubble.size / 2,
          left: bubble.x,
          top: bubble.startTop,
          transform: [{ translateY }, { translateX }, { scale }],
          opacity,
        },
      ]}
    >
      <Pressable
        style={[styles.bubblePressable, { borderRadius: bubble.size / 2 }]}
        onPressIn={handlePop}
        hitSlop={12}
      >
        <LinearGradient
          colors={bubble.colorPair as [string, string]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.3, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
        <View style={styles.bubbleShine} />
      </Pressable>
    </Animated.View>
  );
}

export default function GamesScreen() {
  const insets = useSafeAreaInsets();
  const { recordSession } = useApp();

  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [bursts, setBursts] = useState<PopEffect[]>([]);
  const [labels, setLabels] = useState<PopEffect[]>([]);
  const nextIdRef = useRef(0);
  const soundRef = useRef<any>(null);
  const containerHeight = SCREEN_HEIGHT - (Platform.OS === "web" ? 67 : insets.top) - 200;

  // Preload pop sound
  useEffect(() => {
    if (!ExpoAudio) return;
    ExpoAudio.setAudioModeAsync({ playsInSilentModeIOS: true }).catch(() => {});
    ExpoAudio.Sound.createAsync(require("../assets/pop.mp3"), { shouldPlay: false })
      .then(({ sound }: { sound: any }) => { soundRef.current = sound; })
      .catch(() => {});
    return () => {
      soundRef.current?.unloadAsync().catch(() => {});
    };
  }, []);

  const playPop = useCallback(async () => {
    try {
      if (soundRef.current) {
        await soundRef.current.setPositionAsync(0);
        await soundRef.current.playAsync();
      }
    } catch (_) {}
  }, []);

  const spawnBubble = useCallback(() => {
    const id = nextIdRef.current++;
    const bubble = generateBubble(id, containerHeight);
    setBubbles((prev) => {
      const active = prev.filter((b) => !b.popped);
      if (active.length >= NUM_BUBBLES) return prev;
      return [...prev, bubble];
    });
    setTimeout(() => {
      setBubbles((prev) => prev.filter((b) => b.id !== id));
    }, bubble.speed + 500);
  }, [containerHeight]);

  useEffect(() => {
    if (!isPlaying || isComplete) return;

    const spawnInterval = setInterval(spawnBubble, 400);
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          clearInterval(spawnInterval);
          setIsPlaying(false);
          setIsComplete(true);
          recordSession("games", 60);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    for (let i = 0; i < 5; i++) {
      setTimeout(spawnBubble, i * 200);
    }

    return () => {
      clearInterval(spawnInterval);
      clearInterval(timer);
    };
  }, [isPlaying, isComplete]);

  const handlePop = useCallback((id: number, x: number, y: number, color: string) => {
    playPop();
    setBubbles((prev) => prev.filter((b) => b.id !== id));

    // Spawn burst + cortisol label at pop location
    const effectId = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id: effectId, x, y, color }]);
    setLabels((prev) => [...prev, { id: effectId, x, y, color }]);

    // Pure state update only — side effects handled in useEffect below
    setScore((s) => s + 1);
  }, [playPop]);

  // Handle game completion as a side effect of score changing (not inside updater)
  const timeLeftRef = useRef(timeLeft);
  useEffect(() => { timeLeftRef.current = timeLeft; }, [timeLeft]);

  useEffect(() => {
    if (isPlaying && score >= GOAL) {
      setIsPlaying(false);
      setIsComplete(true);
      recordSession("games", 60 - timeLeftRef.current);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  }, [score, isPlaying, recordSession]);

  const handleBurstDone = useCallback((id: number) => {
    setBursts((prev) => prev.filter((b) => b.id !== id));
  }, []);

  const handleLabelDone = useCallback((id: number) => {
    setLabels((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const handleStart = () => {
    setScore(0);
    setTimeLeft(60);
    setIsComplete(false);
    setBubbles([]);
    setBursts([]);
    setLabels([]);
    nextIdRef.current = 0;
    setIsPlaying(true);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top + 16;

  return (
    <LinearGradient
      colors={["#0F172A", "#1E293B", "#020617"]}
      style={styles.container}
    >
      <View style={[styles.inner, { paddingTop: topPad }]}>
        <View style={styles.header}>
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-down" size={24} color="rgba(255,255,255,0.9)" />
          </Pressable>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>Bubble Pop</Text>
            <Text style={styles.headerSub}>Stress Relief Game</Text>
          </View>
          {isPlaying && (
            <View style={styles.timerBadge}>
              <Text style={styles.timerText}>{timeLeft}s</Text>
            </View>
          )}
          {!isPlaying && <View style={{ width: 50 }} />}
        </View>

        {!isPlaying && !isComplete && (
          <View style={styles.startContent}>
            <View style={styles.gameInfo}>
              <Text style={styles.gameTitle}>Pop {GOAL} bubbles</Text>
              <Text style={styles.gameDesc}>
                Tap the colorful bubbles as they float up. Each pop releases a little stress.
                You have 60 seconds!
              </Text>
            </View>

            <View style={styles.previewBubbles}>
              {BUBBLE_COLORS.slice(0, 4).map((colors, i) => (
                <LinearGradient
                  key={i}
                  colors={colors as [string, string]}
                  style={[
                    styles.previewBubble,
                    { transform: [{ translateY: i % 2 === 0 ? -10 : 10 }] },
                  ]}
                />
              ))}
            </View>

            <Pressable
              style={({ pressed }) => [
                styles.startBtn,
                pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] },
              ]}
              onPress={handleStart}
            >
              <Ionicons name="play" size={22} color={Colors.text} />
              <Text style={styles.startBtnText}>Start Game</Text>
            </Pressable>
          </View>
        )}

        {isPlaying && (
          <>
            <View style={styles.scoreRow}>
              <View style={styles.scoreBadge}>
                <Text style={styles.scoreNum}>{score}</Text>
                <Text style={styles.scoreLabel}>/{GOAL} popped</Text>
              </View>
              <View style={styles.scoreProgressBg}>
                <View
                  style={[
                    styles.scoreProgressFill,
                    { width: `${(score / GOAL) * 100}%` as any },
                  ]}
                />
              </View>
            </View>

            <View style={[styles.gameArea, { height: containerHeight }]}>
              {bubbles.map((bubble) => (
                <BubbleComponent
                  key={bubble.id}
                  bubble={bubble}
                  onPop={handlePop}
                />
              ))}
              {bursts.map((effect) => (
                <BurstEffect key={effect.id} effect={effect} onDone={handleBurstDone} />
              ))}
              {labels.map((label) => (
                <CortisolLabel
                  key={label.id}
                  id={label.id}
                  x={label.x}
                  y={label.y}
                  onDone={handleLabelDone}
                />
              ))}
            </View>
          </>
        )}

        {isComplete && (
          <View style={styles.completeContent}>
            <Ionicons name="happy-outline" size={80} color="rgba(255,255,255,0.9)" />
            <Text style={styles.completeTitle}>
              {score >= GOAL ? "Amazing!" : "Nice try!"}
            </Text>
            <Text style={styles.completeSub}>
              {score >= GOAL
                ? `You popped all ${GOAL} bubbles!\nDo you feel a bit lighter?`
                : `You popped ${score} bubbles.\nTry again to beat your score!`}
            </Text>
            <View style={styles.completeScore}>
              <Text style={styles.completeScoreNum}>{score}</Text>
              <Text style={styles.completeScoreLabel}>bubbles popped</Text>
            </View>
            <View style={styles.completeBtns}>
              <Pressable
                style={({ pressed }) => [styles.playAgainBtn, pressed && { opacity: 0.85 }]}
                onPress={handleStart}
              >
                <LinearGradient
                  colors={Colors.gradients.deepBreathing}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.playAgainGradient}
                >
                  <Ionicons name="refresh" size={18} color={Colors.white} />
                  <Text style={styles.playAgainText}>Play Again</Text>
                </LinearGradient>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.homeBtn, pressed && { opacity: 0.7 }]}
                onPress={() => router.back()}
              >
                <Text style={styles.homeBtnText}>Back to home</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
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
    fontSize: 18,
    color: Colors.white,
  },
  headerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
  },
  timerBadge: {
    width: 50,
    height: 34,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  timerText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: Colors.white,
  },
  startContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 32,
  },
  gameInfo: { alignItems: "center", gap: 12 },
  gameTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  gameDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    lineHeight: 23,
  },
  previewBubbles: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  previewBubble: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  startBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: Colors.white,
    borderRadius: 20,
    paddingHorizontal: 40,
    paddingVertical: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  startBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.text,
  },
  scoreRow: {
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 8,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  scoreNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    color: Colors.white,
  },
  scoreLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "rgba(255,255,255,0.6)",
  },
  scoreProgressBg: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 3,
    overflow: "hidden",
  },
  scoreProgressFill: {
    height: "100%",
    backgroundColor: "#4FD1C5",
    borderRadius: 3,
    shadowColor: "#4FD1C5",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 2,
  },
  gameArea: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  bubble: {
    position: "absolute",
    overflow: "hidden",
  },
  bubblePressable: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  bubbleShine: {
    position: "absolute",
    top: "15%",
    left: "20%",
    width: "30%",
    height: "30%",
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.6)",
  },
  cortisolLabel: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    width: 160,
    alignItems: "center",
  },
  cortisolText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#F0FFF4",
    letterSpacing: 0.5,
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  completeContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  completeTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 40,
    color: Colors.white,
    letterSpacing: -1,
  },
  completeSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
    lineHeight: 23,
  },
  completeScore: {
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 20,
    paddingHorizontal: 36,
    paddingVertical: 18,
    gap: 4,
  },
  completeScoreNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 48,
    color: Colors.white,
    letterSpacing: -2,
  },
  completeScoreLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  completeBtns: {
    width: "100%",
    gap: 12,
    marginTop: 8,
  },
  playAgainBtn: {
    borderRadius: 18,
    overflow: "hidden",
  },
  playAgainGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 18,
  },
  playAgainText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: Colors.white,
  },
  homeBtn: {
    alignItems: "center",
    paddingVertical: 14,
  },
  homeBtnText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "rgba(255,255,255,0.7)",
  },
});
