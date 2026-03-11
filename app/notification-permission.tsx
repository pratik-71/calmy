import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const BENEFITS = [
  {
    icon: "timer-outline" as const,
    title: "Timely Break Reminders",
    desc: "Get gentle nudges to breathe and relax throughout your day",
  },
  {
    icon: "moon-outline" as const,
    title: "Sleep Routine Alerts",
    desc: "Wind-down reminders 30 minutes before your bedtime",
  },
  {
    icon: "flame-outline" as const,
    title: "Streak Motivation",
    desc: "Stay on track with daily streak encouragement",
  },
];

export default function NotificationPermissionScreen() {
  const insets = useSafeAreaInsets();
  const { setNotificationsEnabled } = useApp();

  const handleEnable = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setNotificationsEnabled(true);
    router.replace("/(tabs)");
  };

  const handleSkip = () => {
    router.replace("/(tabs)");
  };

  return (
    <LinearGradient colors={["#F5F9F7", "#EBF5F1"]} style={styles.container}>
      <View
        style={[
          styles.inner,
          {
            paddingTop: Platform.OS === "web" ? 67 : insets.top + 24,
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 20,
          },
        ]}
      >
        <View style={styles.topSection}>
          <View style={styles.bellContainer}>
            <LinearGradient
              colors={Colors.gradients.deepBreathing}
              style={styles.bellGradient}
            >
              <Ionicons name="notifications-outline" size={44} color={Colors.white} />
            </LinearGradient>
            <View style={styles.bellBadge}>
              <Text style={styles.bellBadgeText}>3</Text>
            </View>
          </View>

          <Text style={styles.title}>Stay on track</Text>
          <Text style={styles.subtitle}>
            Allow StressBuddy to send you gentle reminders that help you build a calming daily routine
          </Text>
        </View>

        <View style={styles.benefits}>
          {BENEFITS.map((b, i) => (
            <View key={i} style={styles.benefitRow}>
              <View style={styles.benefitIcon}>
                <Ionicons name={b.icon} size={20} color={Colors.primary} />
              </View>
              <View style={styles.benefitText}>
                <Text style={styles.benefitTitle}>{b.title}</Text>
                <Text style={styles.benefitDesc}>{b.desc}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.enableButton,
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
            onPress={handleEnable}
          >
            <LinearGradient
              colors={Colors.gradients.deepBreathing}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.enableGradient}
            >
              <Ionicons name="notifications" size={18} color={Colors.white} />
              <Text style={styles.enableText}>Enable Notifications</Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.skipButton, pressed && { opacity: 0.7 }]}
            onPress={handleSkip}
          >
            <Text style={styles.skipText}>Maybe later</Text>
          </Pressable>

          <Text style={styles.note}>
            You can always change this in your profile settings
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: 28,
    justifyContent: "space-between",
  },
  topSection: {
    alignItems: "center",
    gap: 16,
  },
  bellContainer: {
    position: "relative",
    marginBottom: 8,
  },
  bellGradient: {
    width: 100,
    height: 100,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  bellBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  bellBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: Colors.white,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 23,
    paddingHorizontal: 8,
  },
  benefits: {
    gap: 16,
  },
  benefitRow: {
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
    backgroundColor: Colors.white,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${Colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: { flex: 1, gap: 3 },
  benefitTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.text,
  },
  benefitDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  actions: {
    gap: 12,
    alignItems: "center",
  },
  enableButton: {
    width: "100%",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  enableGradient: {
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  enableText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: Colors.white,
  },
  skipButton: { paddingVertical: 10 },
  skipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  note: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
  },
});
