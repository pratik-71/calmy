import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import * as Haptics from "expo-haptics";

interface Track {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: readonly [string, string];
}

const TRACKS: Track[] = [
  {
    id: "rain",
    title: "Gentle Rain",
    subtitle: "Nature sounds",
    duration: "∞",
    icon: "rainy-outline",
    colors: ["#5B8FD4", "#7AAEDD"],
  },
  {
    id: "ocean",
    title: "Ocean Waves",
    subtitle: "Nature sounds",
    duration: "∞",
    icon: "water-outline",
    colors: ["#3D7A9E", "#5BA8CC"],
  },
  {
    id: "forest",
    title: "Forest Walk",
    subtitle: "Nature sounds",
    duration: "∞",
    icon: "leaf-outline",
    colors: ["#4A8E6A", "#6EBF8B"],
  },
  {
    id: "fire",
    title: "Crackling Fire",
    subtitle: "Ambient sounds",
    duration: "∞",
    icon: "flame-outline",
    colors: ["#9E5A3A", "#D4836A"],
  },
  {
    id: "meditation",
    title: "Singing Bowls",
    subtitle: "Meditation",
    duration: "20:00",
    icon: "ellipse-outline",
    colors: ["#7B5E9E", "#A88CC8"],
  },
  {
    id: "white",
    title: "White Noise",
    subtitle: "Focus & Sleep",
    duration: "∞",
    icon: "radio-outline",
    colors: ["#5E7A8E", "#8EAABB"],
  },
  {
    id: "piano",
    title: "Soft Piano",
    subtitle: "Calm music",
    duration: "45:00",
    icon: "musical-notes-outline",
    colors: ["#6E5E9E", "#9E8ECC"],
  },
  {
    id: "birds",
    title: "Morning Birds",
    subtitle: "Nature sounds",
    duration: "∞",
    icon: "sunny-outline",
    colors: ["#8E9E4A", "#B8CC6A"],
  },
];

function WaveAnimation({ isPlaying, color }: { isPlaying: boolean; color: string }) {
  const b0 = useRef(new Animated.Value(0.3)).current;
  const b1 = useRef(new Animated.Value(0.3)).current;
  const b2 = useRef(new Animated.Value(0.3)).current;
  const b3 = useRef(new Animated.Value(0.3)).current;
  const b4 = useRef(new Animated.Value(0.3)).current;
  const bars = [b0, b1, b2, b3, b4];

  useEffect(() => {
    const animations = bars.map((bar, i) => {
      if (!isPlaying) {
        return Animated.timing(bar, { toValue: 0.3, duration: 300, useNativeDriver: true });
      }
      return Animated.loop(
        Animated.sequence([
          Animated.delay(i * 80),
          Animated.timing(bar, {
            toValue: 1,
            duration: 350 + i * 50,
            useNativeDriver: true,
          }),
          Animated.timing(bar, {
            toValue: 0.3,
            duration: 350 + i * 50,
            useNativeDriver: true,
          }),
        ])
      );
    });
    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [isPlaying]);

  return (
    <View style={waveStyles.container}>
      {bars.map((bar, i) => (
        <Animated.View
          key={i}
          style={[
            waveStyles.bar,
            {
              backgroundColor: color,
              transform: [{ scaleY: bar }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const waveStyles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    height: 24,
  },
  bar: {
    width: 3,
    height: 20,
    borderRadius: 2,
  },
});

export default function SoundsScreen() {
  const insets = useSafeAreaInsets();
  const [playingId, setPlayingId] = useState<string | null>(null);

  const togglePlay = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPlayingId((prev) => (prev === id ? null : id));
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 24;

  const playingTrack = TRACKS.find((t) => t.id === playingId);

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 16 },
        ]}
      >
        <Pressable
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          onPress={() => router.back()}
        >
          <Ionicons name="chevron-down" size={24} color={Colors.text} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Relaxing Sounds</Text>
          <Text style={styles.headerSub}>Calm your mind with natural audio</Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      {playingTrack && (
        <View style={styles.nowPlayingBar}>
          <LinearGradient
            colors={playingTrack.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.nowPlayingGradient}
          >
            <View style={styles.nowPlayingIcon}>
              <Ionicons name={playingTrack.icon} size={18} color={Colors.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nowPlayingTitle}>{playingTrack.title}</Text>
              <Text style={styles.nowPlayingSub}>Now playing</Text>
            </View>
            <WaveAnimation isPlaying={true} color="rgba(255,255,255,0.9)" />
            <Pressable
              style={styles.nowPlayingStop}
              onPress={() => setPlayingId(null)}
            >
              <Ionicons name="stop" size={18} color={Colors.white} />
            </Pressable>
          </LinearGradient>
        </View>
      )}

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: botPad + (playingTrack ? 80 : 0) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {TRACKS.map((track) => {
          const isPlaying = playingId === track.id;

          return (
            <Pressable
              key={track.id}
              style={({ pressed }) => [
                styles.trackCard,
                isPlaying && styles.trackCardActive,
                pressed && { opacity: 0.88, transform: [{ scale: 0.99 }] },
              ]}
              onPress={() => togglePlay(track.id)}
            >
              <LinearGradient
                colors={track.colors}
                style={styles.trackIcon}
              >
                <Ionicons name={track.icon} size={22} color={Colors.white} />
              </LinearGradient>
              <View style={styles.trackInfo}>
                <Text style={styles.trackTitle}>{track.title}</Text>
                <Text style={styles.trackSub}>{track.subtitle}</Text>
              </View>
              {isPlaying ? (
                <WaveAnimation isPlaying={true} color={track.colors[0]} />
              ) : (
                <View style={styles.trackMeta}>
                  <Text style={styles.trackDuration}>{track.duration}</Text>
                  <View style={[styles.playBtn, { backgroundColor: track.colors[0] + "20" }]}>
                    <Ionicons name="play" size={16} color={track.colors[0]} />
                  </View>
                </View>
              )}
            </Pressable>
          );
        })}

        <View style={styles.noteCard}>
          <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
          <Text style={styles.noteText}>
            Sounds play in ambient mode. For full audio experience, headphones are recommended.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 12,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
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
    color: Colors.text,
  },
  headerSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  nowPlayingBar: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  nowPlayingGradient: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  nowPlayingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  nowPlayingTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.white,
  },
  nowPlayingSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
  },
  nowPlayingStop: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 10,
  },
  trackCard: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  trackCardActive: {
    borderColor: Colors.primaryLight,
    backgroundColor: `${Colors.primary}08`,
  },
  trackIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  trackInfo: { flex: 1, gap: 2 },
  trackTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.text,
  },
  trackSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  trackMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  trackDuration: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
  },
  playBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  noteCard: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: Colors.backgroundAlt,
    borderRadius: 14,
    padding: 14,
    alignItems: "flex-start",
    marginTop: 4,
  },
  noteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    flex: 1,
    lineHeight: 18,
  },
});
