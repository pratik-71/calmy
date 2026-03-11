import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Switch,
  TextInput,
  Modal,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";

function formatTime(hour: number, minute: number): string {
  const ampm = hour >= 12 ? "PM" : "AM";
  const h = hour % 12 === 0 ? 12 : hour % 12;
  return `${h}:${minute.toString().padStart(2, "0")} ${ampm}`;
}

function AvatarCircle({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <LinearGradient colors={Colors.gradients.deepBreathing} style={styles.avatar}>
      <Text style={styles.avatarText}>{initials || "U"}</Text>
    </LinearGradient>
  );
}

function RowItem({
  icon,
  label,
  value,
  onPress,
  danger,
  rightElement,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  rightElement?: React.ReactNode;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.rowItem,
        pressed && onPress && { backgroundColor: Colors.backgroundAlt },
      ]}
      onPress={onPress}
    >
      <View style={[styles.rowIcon, danger && { backgroundColor: `${Colors.error}15` }]}>
        <Ionicons name={icon} size={18} color={danger ? Colors.error : Colors.primary} />
      </View>
      <Text style={[styles.rowLabel, danger && { color: Colors.error }]}>{label}</Text>
      <View style={{ flex: 1 }} />
      {rightElement}
      {value && <Text style={styles.rowValue}>{value}</Text>}
      {onPress && !rightElement && (
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      )}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const {
    userName,
    setUserName,
    sleepHour,
    sleepMinute,
    wakeHour,
    wakeMinute,
    breakInterval,
    notificationsEnabled,
    setNotificationsEnabled,
    totalSessions,
    currentStreak,
    longestStreak,
    isPremium,
    logout,
  } = useApp();

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  const handleSaveName = () => {
    if (tempName.trim()) setUserName(tempName.trim());
    setEditingName(false);
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      logout();
      return;
    }
    Alert.alert(
      "Log out",
      "This will clear all your data and progress. Are you sure?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Log out",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            logout();
          },
        },
      ]
    );
  };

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
        <Text style={styles.screenTitle}>Profile</Text>

        <View style={styles.profileCard}>
          <AvatarCircle name={userName} />
          <View style={styles.profileInfo}>
            <View style={styles.profileNameRow}>
              <Text style={styles.profileName}>{userName}</Text>
              {isPremium && (
                <View style={styles.premiumBadge}>
                  <Ionicons name="diamond" size={10} color="#F5A23A" />
                  <Text style={styles.premiumBadgeText}>Premium</Text>
                </View>
              )}
            </View>
            <Text style={styles.profileSub}>StressBuddy Member</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.editBtn, pressed && { opacity: 0.7 }]}
            onPress={() => {
              setTempName(userName);
              setEditingName(true);
            }}
          >
            <Ionicons name="pencil-outline" size={16} color={Colors.primary} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{totalSessions}</Text>
            <Text style={styles.statLabel}>Sessions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{currentStreak}</Text>
            <Text style={styles.statLabel}>Current</Text>
            <Text style={styles.statLabel}>streak</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNum}>{longestStreak}</Text>
            <Text style={styles.statLabel}>Best</Text>
            <Text style={styles.statLabel}>streak</Text>
          </View>
        </View>

        {!isPremium && (
          <Pressable
            style={({ pressed }) => [
              styles.upgradeCard,
              pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
            onPress={() => router.push("/paywall")}
          >
            <LinearGradient
              colors={["#1A2E35", "#2A4A56"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.upgradeGradient}
            >
              <View style={styles.upgradeLeft}>
                <View style={styles.upgradeIconBg}>
                  <Ionicons name="diamond" size={18} color="#F5A23A" />
                </View>
                <View>
                  <Text style={styles.upgradeTitle}>Go Premium</Text>
                  <Text style={styles.upgradeSub}>Unlock full analytics & more</Text>
                </View>
              </View>
              <View style={styles.upgradeChip}>
                <Text style={styles.upgradeChipText}>Free trial</Text>
              </View>
            </LinearGradient>
          </Pressable>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Schedule</Text>
          <View style={styles.card}>
            <RowItem
              icon="moon-outline"
              label="Bedtime"
              value={formatTime(sleepHour, sleepMinute)}
              onPress={() => router.push("/onboarding")}
            />
            <View style={styles.separator} />
            <RowItem
              icon="sunny-outline"
              label="Wake up"
              value={formatTime(wakeHour, wakeMinute)}
              onPress={() => router.push("/onboarding")}
            />
            <View style={styles.separator} />
            <RowItem
              icon="timer-outline"
              label="Break reminder"
              value={`Every ${breakInterval} min`}
              onPress={() => router.push("/onboarding")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.card}>
            <RowItem
              icon="notifications-outline"
              label="Push notifications"
              rightElement={
                <Switch
                  value={notificationsEnabled}
                  onValueChange={(val) => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setNotificationsEnabled(val);
                  }}
                  trackColor={{ false: Colors.border, true: Colors.primaryLight }}
                  thumbColor={notificationsEnabled ? Colors.primary : Colors.white}
                />
              }
            />
            <View style={styles.separator} />
            <RowItem
              icon="bar-chart-outline"
              label="View Analytics"
              onPress={() => router.push("/(tabs)/analytics")}
            />
            <View style={styles.separator} />
            <RowItem
              icon="trophy-outline"
              label="View Streaks"
              onPress={() => router.push("/(tabs)/streaks")}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.card}>
            {isPremium && (
              <>
                <RowItem
                  icon="diamond-outline"
                  label="Manage subscription"
                  onPress={() => router.push("/paywall")}
                />
                <View style={styles.separator} />
              </>
            )}
            <RowItem
              icon="log-out-outline"
              label="Log out"
              onPress={handleLogout}
              danger
            />
          </View>
        </View>

        <Text style={styles.version}>StressBuddy v1.0 · Made with care</Text>
      </ScrollView>

      <Modal visible={editingName} transparent animationType="fade">
        <Pressable style={styles.modalOverlay} onPress={() => setEditingName(false)}>
          <Pressable style={styles.modalBox} onPress={() => {}}>
            <Text style={styles.modalTitle}>Edit name</Text>
            <TextInput
              style={styles.modalInput}
              value={tempName}
              onChangeText={setTempName}
              autoFocus
              placeholder="Your name"
              placeholderTextColor={Colors.textMuted}
              returnKeyType="done"
              onSubmitEditing={handleSaveName}
            />
            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancel}
                onPress={() => setEditingName(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.modalSave} onPress={handleSaveName}>
                <LinearGradient
                  colors={Colors.gradients.deepBreathing}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalSaveGradient}
                >
                  <Text style={styles.modalSaveText}>Save</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: 20, gap: 18 },
  screenTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.text,
    letterSpacing: -0.3,
  },
  profileCard: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.white,
  },
  profileInfo: { flex: 1, gap: 3 },
  profileNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  profileName: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.text,
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#FFF5E0",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#FFD9A0",
  },
  premiumBadgeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: "#D4821A",
  },
  profileSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: Colors.textMuted,
  },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: `${Colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  statsRow: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  statItem: { alignItems: "center", gap: 2 },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 26,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
  },
  statDivider: { width: 1, height: 40, backgroundColor: Colors.border },
  upgradeCard: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: Colors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  upgradeGradient: {
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  upgradeLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  upgradeIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(245,162,58,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  upgradeTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: Colors.white,
  },
  upgradeSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.65)",
  },
  upgradeChip: {
    backgroundColor: "#F5D080",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  upgradeChipText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: "#7A4A00",
  },
  section: { gap: 8 },
  sectionTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: `${Colors.primary}15`,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.text,
  },
  rowValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: Colors.textMuted,
    marginRight: 6,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 16,
  },
  version: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    paddingBottom: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalBox: {
    width: "100%",
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 24,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  modalTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: Colors.text,
  },
  modalInput: {
    backgroundColor: Colors.background,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: Colors.text,
  },
  modalActions: { flexDirection: "row", gap: 10 },
  modalCancel: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.backgroundAlt,
    alignItems: "center",
  },
  modalCancelText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  modalSave: { flex: 1, borderRadius: 14, overflow: "hidden" },
  modalSaveGradient: { paddingVertical: 14, alignItems: "center" },
  modalSaveText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: Colors.white,
  },
});
