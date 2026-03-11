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

const { width, height } = Dimensions.get("window");
const BUBBLE_SIZE = 60;
const NUM_BUBBLES = 12;
const GOAL = 20;

const BUBBLE_COLORS = [
  ["#7DC4B7", "#5B9E8F"],
  ["#7AAEDD", "#5B8FD4"],
  ["#A893D8", "#8B7CC8"],
  ["#F5A78A", "#E8765E"],
  ["#80C89A", "#6EBF8B"],
  ["#F5D080", "#E8B84A"],
];

function generateBubble(id: number) {
  const colorPair = BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)];
  const x = Math.random() * (width - BUBBLE_SIZE - 40) + 20;
  const startY = height + BUBBLE_SIZE;
  const speed = 2000 + Math.random() * 3000;
  const size = BUBBLE_SIZE * (0.7 + Math.random() * 0.6);
  const wobble = (Math.random() - 0.5) * 40;

  return { id, x, startY, speed, size, colorPair, wobble, popped: false };
}

interface Bubble {
  id: number;
  x: number;
  startY: number;
  speed: number;
  size: number;
  colorPair: string[];
  wobble: number;
  popped: boolean;
}

function BubbleComponent({
  bubble,
  containerHeight,
  onPop,
}: {
  bubble: Bubble;
  containerHeight: number;
  onPop: (id: number) => void;
}) {
  const y = useRef(new Animated.Value(bubble.startY)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const x = useRef(new Animated.Value(bubble.x)).current;
  const [popped, setPopped] = useState(false);

  useEffect(() => {
    Animated.timing(y, {
      toValue: -BUBBLE_SIZE,
      duration: bubble.speed,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(x, {
          toValue: bubble.x + bubble.wobble,
          duration: bubble.speed / 4,
          useNativeDriver: true,
        }),
        Animated.timing(x, {
          toValue: bubble.x - bubble.wobble,
          duration: bubble.speed / 4,
          useNativeDriver: true,
        }),
        Animated.timing(x, {
          toValue: bubble.x,
          duration: bubble.speed / 4,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handlePop = () => {
    if (popped) return;
    setPopped(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.parallel([
      Animated.timing(scale, { toValue: 1.6, duration: 200, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => onPop(bubble.id));
  };

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          width: bubble.size,
          height: bubble.size,
          borderRadius: bubble.size / 2,
          transform: [{ translateY: y }, { translateX: x }, { scale }],
          opacity,
          position: "absolute",
          left: 0,
          top: 0,
          pointerEvents: "box-none",
        },
      ]}
    >
      <Pressable
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: bubble.size / 2, overflow: "hidden" },
        ]}
        onPress={handlePop}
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
  const nextIdRef = useRef(0);
  const containerHeight = height - (Platform.OS === "web" ? 67 : insets.top) - 200;

  const spawnBubble = useCallback(() => {
    const id = nextIdRef.current++;
    const bubble = generateBubble(id);
    setBubbles((prev) => {
      const active = prev.filter((b) => !b.popped);
      if (active.length >= NUM_BUBBLES) return prev;
      return [...prev, bubble];
    });
    setTimeout(() => {
      setBubbles((prev) => prev.filter((b) => b.id !== id));
    }, bubble.speed + 500);
  }, []);

  useEffect(() => {
    if (!isPlaying || isComplete) return;

    const spawnInterval = setInterval(spawnBubble, 600);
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

  const handlePop = useCallback((id: number) => {
    setBubbles((prev) => prev.filter((b) => b.id !== id));
    setScore((s) => {
      const newScore = s + 1;
      if (newScore >= GOAL) {
        setIsPlaying(false);
        setIsComplete(true);
        recordSession("games", 60 - timeLeft);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      return newScore;
    });
  }, [timeLeft, recordSession]);

  const handleStart = () => {
    setScore(0);
    setTimeLeft(60);
    setIsComplete(false);
    setBubbles([]);
    nextIdRef.current = 0;
    setIsPlaying(true);
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 24;

  return (
    <LinearGradient
      colors={["#1A2E3A", "#2A4A5A", "#1E3A48"]}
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
                  containerHeight={containerHeight}
                  onPop={handlePop}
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
    backgroundColor: Colors.primaryLight,
    borderRadius: 3,
  },
  gameArea: {
    flex: 1,
    position: "relative",
    overflow: "hidden",
  },
  bubble: {
    position: "absolute",
  },
  bubbleShine: {
    position: "absolute",
    top: "15%",
    left: "20%",
    width: "30%",
    height: "30%",
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.4)",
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
