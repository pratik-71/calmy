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
  Image,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { BlurView } from "expo-blur";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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
    <View style={styles.avatarContainer}>
      <LinearGradient 
        colors={["#4A9B8E", "#2A5D54"]} 
        style={styles.avatar}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <Text style={styles.avatarText}>{initials || "U"}</Text>
      </LinearGradient>
      <View style={styles.avatarRing} />
    </View>
  );
}

function StatWidget({ num, label, icon, color }: { num: number | string; label: string, icon: keyof typeof Ionicons.glyphMap, color: string }) {
  return (
    <View style={styles.statWidget}>
      <View style={[styles.statIconBg, { backgroundColor: `${color}15` }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={styles.statNum}>{num}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
        pressed && onPress && { backgroundColor: "rgba(0,0,0,0.02)" },
      ]}
      onPress={onPress}
    >
      <View style={[styles.rowIcon, danger && { backgroundColor: "rgba(224,120,120,0.1)" }]}>
        <Ionicons name={icon} size={20} color={danger ? "#E07878" : "#5B9E8F"} />
      </View>
      <View style={styles.rowTextContent}>
        <Text style={[styles.rowLabel, danger && { color: "#E07878" }]}>{label}</Text>
        {value && <Text style={styles.rowValue}>{value}</Text>}
      </View>
      {rightElement}
      {onPress && !rightElement && (
        <Ionicons name="chevron-forward" size={18} color="#A0B5B0" />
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
    logout,
    isPremium,
  } = useApp();

  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(userName);

  const handleSaveName = () => {
    if (tempName.trim()) setUserName(tempName.trim());
    setEditingName(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      logout();
      return;
    }
    Alert.alert(
      "Sign Out",
      "Are you sure you want to sign out from Calmy?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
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
      <LinearGradient colors={["#F8FBF9", "#F2F7F5"]} style={StyleSheet.absoluteFill} />
      
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: 0,
            paddingBottom: Platform.OS === "web" ? 34 + 84 : 120,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBackground}>
          <LinearGradient
            colors={["#1E352F", "#2A5D54"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
          <View style={[styles.headerContent, { paddingTop: insets.top + 20 }]}>
            <View style={styles.headerTop}>
               <Text style={styles.headerTitle}>Profile</Text>
               <Pressable 
                style={styles.settingsBtn}
                onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
               >
                 <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
               </Pressable>
            </View>

            <View style={styles.profileSection}>
              <AvatarCircle name={userName} />
              <View style={styles.profileInfo}>
                <View style={styles.nameRow}>
                  <Text style={styles.nameText}>{userName}</Text>
                  <Pressable 
                    onPress={() => {
                      setTempName(userName);
                      setEditingName(true);
                    }}
                    style={styles.editIcon}
                  >
                    <Ionicons name="pencil" size={14} color="rgba(255,255,255,0.6)" />
                  </Pressable>
                </View>
                <View style={styles.membershipBadge}>
                  <Ionicons name={isPremium ? "diamond" : "leaf"} size={12} color={isPremium ? "#F5D080" : "#8EC9C0"} />
                  <Text style={[styles.membershipText, { color: isPremium ? "#F5D080" : "#8EC9C0" }]}>
                    {isPremium ? "Premium Member" : "Calmy Member"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.mainContent}>
          <View style={styles.statsContainer}>
            <StatWidget num={totalSessions} label="Sessions" icon="fitness-outline" color="#5B9E8F" />
            <StatWidget num={currentStreak} label="Streak" icon="flame-outline" color="#F5A623" />
            <StatWidget num={longestStreak} label="Best" icon="trophy-outline" color="#6B9ECC" />
          </View>

          {!isPremium && (
            <Pressable
              style={({ pressed }) => [
                styles.premiumCard,
                pressed && { transform: [{ scale: 0.98 }] },
              ]}
              onPress={() => router.push("/paywall")}
            >
              <LinearGradient
                colors={["#2D4A44", "#1E352F"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.premiumGradient}
              >
                <View style={styles.premiumTextContainer}>
                  <Text style={styles.premiumTitle}>Unlock Premium</Text>
                  <Text style={styles.premiumSub}>Get unlimited access to all practices</Text>
                </View>
                <View style={styles.premiumIconContainer}>
                   <Ionicons name="diamond" size={24} color="#F5D080" />
                </View>
              </LinearGradient>
            </Pressable>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Mindful Schedule</Text>
            <View style={styles.card}>
              <RowItem
                icon="moon-outline"
                label="Bedtime"
                value={formatTime(sleepHour, sleepMinute)}
                onPress={() => router.push({ pathname: "/onboarding", params: { step: 1 } })}
              />
              <View style={styles.divider} />
              <RowItem
                icon="sunny-outline"
                label="Wake up"
                value={formatTime(wakeHour, wakeMinute)}
                onPress={() => router.push({ pathname: "/onboarding", params: { step: 1 } })}
              />
              <View style={styles.divider} />
              <RowItem
                icon="notifications-outline"
                label="Break Reminders"
                value={`Every ${breakInterval} min`}
                onPress={() => router.push({ pathname: "/onboarding", params: { step: 2 } })}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Mindfulness Preferences</Text>
            <View style={styles.card}>
              <View style={styles.notificationFormHeader}>
                <Image 
                  source={require("@/assets/logo.png")} 
                  style={styles.formLogo} 
                />
                <View>
                  <Text style={styles.formTitle}>Notification Center</Text>
                  <Text style={styles.formSub}>Get reminders for your daily peace</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <RowItem
                icon="notifications-circle-outline"
                label="Push Notifications"
                rightElement={
                  <Switch
                    value={notificationsEnabled}
                    onValueChange={(val) => {
                      Haptics.selectionAsync();
                      void setNotificationsEnabled(val);
                    }}
                    trackColor={{ false: "#D5ECE8", true: "#8EC9C0" }}
                    thumbColor={notificationsEnabled ? "#5B9E8F" : "#FFFFFF"}
                  />
                }
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeader}>Account</Text>
            <View style={styles.card}>
              <RowItem
                icon="help-circle-outline"
                label="Support & Feedback"
                onPress={() => {}}
              />
              <View style={styles.divider} />
              <RowItem
                icon="log-out-outline"
                label="Sign Out"
                onPress={handleLogout}
                danger
              />
            </View>
          </View>

          <Text style={styles.versionText}>Calmy Premium v1.2.0 • Handcrafted for Peace</Text>
        </View>
      </ScrollView>

      <Modal visible={editingName} transparent animationType="fade">
        <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill}>
          <Pressable style={styles.modalOverlay} onPress={() => setEditingName(false)}>
            <Pressable style={styles.modalContent} onPress={() => {}}>
              <Text style={styles.modalTitle}>Update Name</Text>
              <TextInput
                style={styles.modalInput}
                value={tempName}
                onChangeText={setTempName}
                autoFocus
                placeholder="How should we call you?"
                placeholderTextColor="#A0B5B0"
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <View style={styles.modalButtons}>
                <Pressable style={styles.modalBtnCancel} onPress={() => setEditingName(false)}>
                  <Text style={styles.modalBtnCancelText}>Cancel</Text>
                </Pressable>
                <Pressable style={styles.modalBtnSave} onPress={handleSaveName}>
                  <LinearGradient
                    colors={["#5B9E8F", "#3D7A6D"]}
                    style={styles.modalBtnGradient}
                  >
                    <Text style={styles.modalBtnSaveText}>Save Changes</Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </BlurView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FBF9" },
  content: { flexGrow: 1 },
  headerBackground: {
    height: 280,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    overflow: "hidden",
  },
  headerContent: {
    paddingHorizontal: 24,
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: 40,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  settingsBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  profileSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  avatarContainer: {
    position: "relative",
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  avatarRing: {
    position: "absolute",
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.2)",
  },
  avatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "#FFFFFF",
  },
  profileInfo: { gap: 6 },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  nameText: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: "#FFFFFF",
  },
  editIcon: {
    padding: 4,
  },
  membershipBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    alignSelf: "flex-start",
  },
  membershipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  mainContent: {
    paddingHorizontal: 20,
    marginTop: -30,
    gap: 24,
  },
  statsContainer: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 20,
    gap: 12,
    shadowColor: "#1E352F",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  statWidget: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statIconBg: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statNum: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#1E352F",
  },
  statLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#A0B5B0",
  },
  premiumCard: {
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: "#F5A623",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  premiumGradient: {
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  premiumTextContainer: { gap: 4 },
  premiumTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#F5D080",
  },
  premiumSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
  },
  premiumIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(245,208,128,0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(245,208,128,0.2)",
  },
  section: { gap: 12 },
  sectionHeader: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: "#4A7A72",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginLeft: 8,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F0F5F3",
  },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 16,
  },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "#F0F7F5",
    alignItems: "center",
    justifyContent: "center",
  },
  rowTextContent: { flex: 1, gap: 2 },
  rowLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "#1E352F",
  },
  rowValue: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "#7A9690",
  },
  divider: {
    height: 1,
    backgroundColor: "#F0F5F3",
    marginLeft: 72,
  },
  versionText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#A0B5B0",
    textAlign: "center",
    marginTop: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContent: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    padding: 24,
    gap: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  modalTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#1E352F",
    textAlign: "center",
  },
  modalInput: {
    backgroundColor: "#F8FBF9",
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#EBF5F1",
    padding: 16,
    fontFamily: "Inter_500Medium",
    fontSize: 17,
    color: "#1E352F",
  },
  modalButtons: { flexDirection: "row", gap: 12 },
  modalBtnCancel: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#F2F7F5",
    alignItems: "center",
  },
  modalBtnCancelText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 15,
    color: "#4A7A72",
  },
  modalBtnSave: {
    flex: 2,
    borderRadius: 16,
    overflow: "hidden",
  },
  modalBtnGradient: {
    paddingVertical: 16,
    alignItems: "center",
  },
  modalBtnSaveText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  notificationFormHeader: {
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    backgroundColor: "rgba(91, 158, 143, 0.03)",
  },
  formLogo: {
    width: 44,
    height: 44,
  },
  formTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#1E352F",
  },
  formSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "#7A9690",
    marginTop: 2,
  },
});
