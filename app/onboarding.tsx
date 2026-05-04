import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  TextInput,
  ScrollView,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const SCREEN_WIDTH = Dimensions.get("window").width;
// Container Padding (24*2) + Gap (12*2) = 72
// Remaining space / 3 = Exact Card Width for a perfect symmetrical 3 column grid
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 72) / 3;

const BREAK_OPTIONS = [60, 90, 120, 150, 180];

function TimeSelector({
  label,
  hour,
  minute,
  onHourChange,
  onMinuteChange,
}: {
  label: string;
  hour: number;
  minute: number;
  onHourChange: (h: number) => void;
  onMinuteChange: (m: number) => void;
}) {
  const hours = Array.from({ length: 24 }, (_, i) => i);
  const minutes = [0, 15, 30, 45];

  const formatHour = (h: number) => {
    const ampm = h >= 12 ? "PM" : "AM";
    const display = h % 12 === 0 ? 12 : h % 12;
    return `${display} ${ampm}`;
  };

  return (
    <View style={styles.timeSelectorContainer}>
      <Text style={styles.timeSelectorLabel}>{label}</Text>
      <View style={styles.timeRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.timeScrollContent}
        >
          {hours.map((h) => (
            <Pressable
              key={h}
              style={[
                styles.timeChip,
                h === hour && styles.timeChipActive,
              ]}
              onPress={() => {
                Haptics.selectionAsync();
                onHourChange(h);
              }}
            >
              <Text
                style={[
                  styles.timeChipText,
                  h === hour && styles.timeChipTextActive,
                ]}
              >
                {formatHour(h)}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <View style={styles.minuteRow}>
        {minutes.map((m) => (
          <Pressable
            key={m}
            style={[
              styles.minuteChip,
              m === minute && styles.minuteChipActive,
            ]}
            onPress={() => {
              Haptics.selectionAsync();
              onMinuteChange(m);
            }}
          >
            <Text
              style={[
                styles.minuteChipText,
                m === minute && styles.minuteChipTextActive,
              ]}
            >
              :{m.toString().padStart(2, "0")}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function OnboardingScreen() {
  const params = useLocalSearchParams<{ step: string }>();
  const insets = useSafeAreaInsets();
  const { 
    completeOnboarding, 
    userName: currentName,
    sleepHour: currentSleepHour,
    sleepMinute: currentSleepMinute,
    wakeHour: currentWakeHour,
    wakeMinute: currentWakeMinute,
    breakInterval: currentBreakInterval
  } = useApp();

  const [step, setStep] = useState(params.step ? parseInt(params.step) : 0);
  const [name, setName] = useState(currentName || "");
  const [sleepHour, setSleepHour] = useState(currentSleepHour || 22);
  const [sleepMinute, setSleepMinute] = useState(currentSleepMinute || 30);
  const [wakeHour, setWakeHour] = useState(currentWakeHour || 7);
  const [wakeMinute, setWakeMinute] = useState(currentWakeMinute || 0);
  const [breakInterval, setBreakInterval] = useState(currentBreakInterval || 40);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (step < 2) {
      setStep(step + 1);
    } else {
      completeOnboarding({
        userName: name.trim() || "Friend",
        sleepHour,
        sleepMinute,
        wakeHour,
        wakeMinute,
        breakInterval,
      });
      router.replace("/(tabs)");
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top + 16;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 20;

  return (
    <LinearGradient colors={["#F5F9F7", "#EBF5F1"]} style={styles.container}>
      <View style={[styles.inner, { paddingTop: topPad, paddingBottom: botPad }]}>
        <View style={styles.topBar}>
          {step > 0 ? (
            <Pressable onPress={handleBack} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={22} color={Colors.text} />
            </Pressable>
          ) : (
            <View style={styles.backBtn} />
          )}
          <View style={styles.progressDots}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[styles.dot, i === step && styles.dotActive]}
              />
            ))}
          </View>
          <View style={styles.backBtn} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
          {step === 0 && (
            <View style={styles.stepContent}>
              <View style={styles.iconBadge}>
                <Ionicons name="person-outline" size={28} color={Colors.primary} />
              </View>
              <Text style={styles.stepTitle}>What&apos;s your name?</Text>
              <Text style={styles.stepSubtitle}>
                We&apos;ll use this to personalize your experience
              </Text>
              <TextInput
                style={styles.nameInput}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor={Colors.textMuted}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={handleNext}
              />
            </View>
          )}

          {step === 1 && (
            <View style={styles.stepContent}>
              <View style={styles.iconBadge}>
                <Ionicons name="moon-outline" size={28} color={Colors.primary} />
              </View>
              <Text style={styles.stepTitle}>Your sleep schedule</Text>
              <Text style={styles.stepSubtitle}>
                Help us understand your daily rhythm
              </Text>
              <TimeSelector
                label="Bedtime"
                hour={sleepHour}
                minute={sleepMinute}
                onHourChange={setSleepHour}
                onMinuteChange={setSleepMinute}
              />
              <View style={styles.separator} />
              <TimeSelector
                label="Wake up"
                hour={wakeHour}
                minute={wakeMinute}
                onHourChange={setWakeHour}
                onMinuteChange={setWakeMinute}
              />
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContent}>
              <View style={styles.iconBadge}>
                <Ionicons name="timer-outline" size={28} color={Colors.primary} />
              </View>
              <Text style={styles.stepTitle}>Break reminder</Text>
              <Text style={styles.stepSubtitle}>
                How often should we remind you to take a mindful break?
              </Text>
              <View style={styles.breakGrid}>
                {BREAK_OPTIONS.map((mins) => (
                  <Pressable
                    key={mins}
                    style={[
                      styles.breakCard,
                      mins === breakInterval && styles.breakCardActive,
                    ]}
                    onPress={() => {
                      Haptics.selectionAsync();
                      setBreakInterval(mins);
                    }}
                  >
                    <Text
                      style={[
                        styles.breakMins,
                        mins === breakInterval && styles.breakMinsActive,
                      ]}
                    >
                      {mins >= 60 ? mins / 60 : mins}
                    </Text>
                    <Text
                      style={[
                        styles.breakLabel,
                        mins === breakInterval && styles.breakLabelActive,
                      ]}
                    >
                      {mins >= 60 ? "hr" : "min"}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <View style={styles.breakNote}>
                <Ionicons name="information-circle-outline" size={16} color={Colors.textMuted} />
                <Text style={styles.breakNoteText}>
                  We&apos;ll gently remind you every {breakInterval >= 60 ? `${breakInterval / 60} hour${breakInterval / 60 > 1 ? 's' : ''}` : `${breakInterval} minute${breakInterval > 1 ? 's' : ''}`} to breathe and relax
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        <Pressable
          style={({ pressed }) => [
            styles.nextButton,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}
          onPress={handleNext}
        >
          <View style={styles.nextButtonContent}>
            <Text style={styles.nextText}>
              {step < 2 ? "Continue" : "Let's go"}
            </Text>
            <Ionicons name="arrow-forward" size={18} color={Colors.white} />
          </View>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  progressDots: {
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  content: {
    flex: 1,
  },
  stepContent: {
    gap: 16,
    paddingBottom: 24,
  },
  iconBadge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: `${Colors.primary}18`,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  stepTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  stepSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  nameInput: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 20,
    paddingVertical: 16,
    fontFamily: "Inter_500Medium",
    fontSize: 17,
    color: Colors.text,
    marginTop: 8,
  },
  timeSelectorContainer: { gap: 10 },
  timeSelectorLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  timeRow: { marginHorizontal: -4 },
  timeScrollContent: {
    paddingHorizontal: 4,
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  timeChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  timeChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  timeChipTextActive: {
    color: Colors.white,
  },
  minuteRow: {
    flexDirection: "row",
    gap: 8,
  },
  minuteChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
  },
  minuteChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  minuteChipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.textSecondary,
  },
  minuteChipTextActive: {
    color: Colors.white,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  breakGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
  },
  breakCard: {
    width: GRID_CARD_WIDTH,
    height: GRID_CARD_WIDTH,
    backgroundColor: Colors.white,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  breakCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  breakMins: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
  },
  breakMinsActive: { color: Colors.white },
  breakLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  breakLabelActive: { color: `${Colors.white}CC` },
  breakNote: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    backgroundColor: `${Colors.primary}12`,
    padding: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  breakNoteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 19,
  },
  nextButton: {
    marginTop: 16,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  nextButtonContent: {
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 17,
    color: Colors.white,
  },
});
