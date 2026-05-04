import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Animated,
  Dimensions,
  Image,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";
import * as Linking from "expo-linking";
import { BlurView } from "expo-blur";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Stop } from "react-native-svg";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

function GlassCard({ children, style }: { children: React.ReactNode, style?: any }) {
  if (Platform.OS !== 'web') {
    return (
      <BlurView intensity={20} tint="light" style={[styles.glassCard, style]}>
        {children}
      </BlurView>
    );
  }
  return (
    <View style={[styles.glassCard, { backgroundColor: 'rgba(255,255,255,0.12)' }, style]}>
      {children}
    </View>
  );
}



interface ActivityItem {
  id: string;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  colors: string[];
  glow: string;
  route: string;
  image: string;
}

const ACTIVITY_IMAGES: { [key: string]: any } = {
  box: require("@/assets/meditation_cover.png"),
  mindfulness: require("@/assets/mindfulness_exercise.png"),
  games: require("@/assets/stress_release_exercise.png"),
  progressive: require("@/assets/meditation_cover.png"), // Placeholder
};

const ACTIVITIES: ActivityItem[] = [
  {
    id: "box",
    title: "Box Breathing",
    subtitle: "Focus and clarity",
    icon: "square-outline",
    colors: ["#3D7A6D", "#5B9E8F", "#8EC9C0"],
    glow: "#E4F4D4",
    route: "/exercise/box",
    image: "box",
  },
  {
    id: "mindfulness",
    title: "Mindfulness",
    subtitle: "Inner awareness",
    icon: "flower-outline",
    colors: ["#D47A22", "#F5A623", "#F5D080"],
    glow: "#FDF4D4",
    route: "/exercise/mindfulness",
    image: "mindfulness",
  },
  {
    id: "games",
    title: "Stress Release",
    subtitle: "Quick relief",
    icon: "game-controller-outline",
    colors: ["#4A7A8E", "#6B9ECC", "#A89DC8"],
    glow: "#D4E8F4",
    route: "/games",
    image: "games",
  },
  {
    id: "progressive",
    title: "Body Relax",
    subtitle: "Physical release",
    icon: "body-outline",
    colors: ["#2D4A56", "#4A7A8E", "#6B9ECC"],
    glow: "#E4D4F4",
    route: "/exercise/progressive",
    image: "progressive",
  },
];

function ActivityCard({ item }: { item: ActivityItem }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.activityCard,
        pressed && { transform: [{ scale: 0.98 }] },
      ]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        router.push(item.route as any);
      }}
    >
      <View style={styles.activityCardInner}>
        <Image
          source={ACTIVITY_IMAGES[item.image]}
          style={styles.activityImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={['rgba(30, 53, 47, 0.1)', 'rgba(30, 53, 47, 0.85)']}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.activityContentOverlayTwoCol}>
          <View style={styles.activityIconGlassSmallTwoCol}>
            <Ionicons name={item.icon} size={16} color="#FFFFFF" />
          </View>
          <View style={{ gap: 2 }}>
            <Text style={styles.activityTitleTwoCol}>{item.title}</Text>
            <Text style={styles.activitySubTwoCol}>{item.subtitle}</Text>
          </View>
        </View>

        <View style={styles.activityPlayBadgeTwoCol}>
          <Ionicons name="play" size={10} color="#1E352F" />
        </View>
      </View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { userName, notificationsEnabled, totalSessions } = useApp();
  const [showNotificationModal, setShowNotificationModal] = React.useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    checkNotificationPermissions();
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

  const checkNotificationPermissions = async () => {
    if (Platform.OS === "web") return;

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    setShowNotificationModal(
      notificationsEnabled && existingStatus !== "granted"
    );
  };

  const handleOpenSettings = async () => {
    await Linking.openSettings();
    setShowNotificationModal(false);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#10211D', '#1E352F', '#2A5D54']}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />


      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Platform.OS === "web" ? 60 : insets.top + 10,
            // More space for floating player
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topSections}>
          <View style={styles.topRow}>
            <View style={styles.topHeaderContent}>
              <Image 
                source={require("@/assets/logo.png")} 
                style={styles.logoMini} 
                resizeMode="contain"
              />
              <View style={styles.userProfile}>
                <View>
                  <Text style={styles.profileName}>{userName}</Text>
                  <Text style={styles.profileEmail}>alexndr@gmail.com</Text>
                </View>
              </View>
            </View>
            <Pressable style={styles.menuBtn}>
              <View style={styles.menuLine} />
              <View style={[styles.menuLine, { width: 18 }]} />
              <View style={styles.menuLine} />
            </Pressable>
          </View>

          <View style={styles.moodSection}>
            <Text style={styles.moodGreeting}>
              Hi, How do you{"\n"}feel <Text style={styles.underlinedText}>today?</Text>
            </Text>
            <Text style={styles.moodSub}>Select your current emotion</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.moodList}>
              {['Sorry', 'Excited', 'Happy', 'Angry', 'Sad'].map((mood, index) => (
                <View key={mood} style={[styles.moodItem, index === 2 && styles.moodItemActive]}>
                  <View style={[styles.moodIcon, index === 2 && styles.moodIconActive]}>
                    <Ionicons
                      name={mood === 'Happy' ? 'happy' : mood === 'Excited' ? 'flash' : 'sad'}
                      size={20}
                      color={index === 2 ? '#1E352F' : '#8EC9C0'}
                    />
                  </View>
                  <Text style={[styles.moodText, index === 2 && styles.moodTextActive]}>{mood}</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>

        <Animated.View 
          style={[
            styles.whiteSheet, 
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View style={styles.sheetHandle} />

          <View style={styles.sectionHeaderInside}>
            <View>
              <Text style={styles.sheetTitle}>Discover Your Peace</Text>
              <Text style={styles.sheetSub}>Curated exercises for your well-being</Text>
            </View>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.featuredCard,
              pressed && { transform: [{ scale: 0.985 }] }
            ]}
            onPress={() => router.push("/exercise/deep")}
          >
            <Image
              source={require("@/assets/meditation_cover.png")}
              style={styles.featuredImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(30, 53, 47, 0.8)']}
              style={styles.featuredGradient}
            />
            <View style={styles.featuredContent}>
              <View style={styles.featuredBadge}>
                <Text style={styles.featuredBadgeText}>FEATURED SESSION</Text>
              </View>
              <Text style={styles.featuredTitle}>Deep Breathing</Text>
              <Text style={styles.featuredDesc}>Find your center in 5 minutes with guided breathing.</Text>
              <View style={styles.featuredFooter}>
                <View style={styles.featuredTime}>
                  <Ionicons name="time-outline" size={14} color="#FFFFFF" />
                  <Text style={styles.featuredTimeText}>5 mins</Text>
                </View>
                <View style={styles.featuredPlay}>
                  <Ionicons name="play" size={16} color="#1E352F" />
                </View>
              </View>
            </View>
          </Pressable>

          <View style={styles.sectionDivider} />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Daily Practices</Text>
          </View>

          <View style={styles.activitiesGrid}>
            {ACTIVITIES.map((item) => (
              <ActivityCard key={item.id} item={item} />
            ))}
          </View>

          <View style={styles.tipCard}>
            <LinearGradient
              colors={['rgba(142, 201, 192, 0.15)', 'rgba(255, 255, 255, 0.05)']}
              style={styles.tipGradient}
            />
            <View style={styles.tipHeader}>
              <View style={styles.tipIconBox}>
                <Ionicons name="sparkles" size={20} color="#3D7A6D" />
              </View>
              <Text style={styles.tipTitle}>Wellness Insight</Text>
            </View>
            <Text style={styles.tipText}>
              "True serenity is not the absence of storm, but the peace within the center of it."
            </Text>
            <View style={styles.tipDivider} />
            <Text style={styles.tipFooter}>Daily reminder for your journey</Text>
          </View>

          <View style={styles.pageEnd}>
            <View style={styles.endLine} />
            <Ionicons name="leaf-outline" size={20} color="rgba(30, 53, 47, 0.15)" />
            <View style={styles.endLine} />
          </View>
        </Animated.View>
      </ScrollView>
      {showNotificationModal && (
        <View style={StyleSheet.absoluteFill}>
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={styles.modalOverlay}>
            <GlassCard style={styles.modalContent}>
              <View style={styles.modalLogoContainer}>
                <Image
                  source={require("@/assets/logo.png")}
                  style={styles.modalLogo}
                />
              </View>
              <Text style={styles.modalTitle}>Stay Connected</Text>
              <Text style={styles.modalText}>
                Allow notifications to receive gentle whispers of mindfulness throughout your day.
              </Text>

              <Pressable
                style={({ pressed }) => [
                  styles.modalPrimaryBtn,
                  pressed && { transform: [{ scale: 0.98 }] },
                ]}
                onPress={handleOpenSettings}
              >
                <LinearGradient
                  colors={['#4A9B8E', '#3D7A6D']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.modalBtnGradient}
                >
                  <Text style={styles.modalPrimaryBtnText}>Enable Whispers</Text>
                </LinearGradient>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.modalSecondaryBtn,
                  pressed && { opacity: 0.7 },
                ]}
                onPress={() => setShowNotificationModal(false)}
              >
                <Text style={styles.modalSecondaryBtnText}>Remain Silent</Text>
              </Pressable>
            </GlassCard>
          </View>
        </View>
      )}
    </View>
  );
}

const CARD_WIDTH = (SCREEN_WIDTH - 48 - 16) / 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10211D",
  },
  bgDecoration: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  decorOrb: {
    position: 'absolute',
    borderRadius: 1000,
  },
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 0,
  },
  topSections: {
    paddingHorizontal: 24,
  },
  glassCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    overflow: "hidden",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 30,
  },
  topHeaderContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoMini: {
    width: 38,
    height: 38,
    borderRadius:10,
    backgroundColor: "rgba(255,255,255,0.15)",
    opacity: 0.9,
  },
  userProfile: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingLeft: 12,
    borderLeftWidth: 1,
    borderLeftColor: "rgba(255,255,255,0.15)",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  profileName: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#FFFFFF",
  },
  profileEmail: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
  },
  menuBtn: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "flex-end",
    gap: 6,
  },
  menuLine: {
    width: 24,
    height: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 2,
  },
  moodSection: {
    marginBottom: 40,
  },
  moodGreeting: {
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    color: "#FFFFFF",
    lineHeight: 40,
    marginBottom: 8,
  },
  underlinedText: {
    textDecorationLine: "underline",
  },
  moodSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 20,
  },
  moodList: {
    gap: 16,
  },
  moodItem: {
    alignItems: "center",
    gap: 8,
    opacity: 0.6,
  },
  moodItemActive: {
    opacity: 1,
  },
  moodIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  moodIconActive: {
    backgroundColor: "#8EC9C0",
  },
  moodText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    color: "#FFFFFF",
  },
  moodTextActive: {
    color: "#8EC9C0",
  },
  whiteSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: 200, // Extra padding for beautiful ending
    flex: 1,
    minHeight: SCREEN_HEIGHT * 0.7, // Ensure it fills the screen
    marginTop: 0,
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: "rgba(30, 53, 47, 0.1)",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 30,
  },
  happinessSection: {
    marginBottom: 30,
  },
  happinessHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  happinessTitle: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 22,
    color: "#1E352F",
    marginBottom: 4,
  },
  happinessSub: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "#1E352F",
    letterSpacing: -0.5,
  },
  sheetTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: "#1E352F",
    letterSpacing: -0.5,
  },
  sheetSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(30, 53, 47, 0.45)",
    marginTop: 2,
  },
  happinessImage: {
    width: 60,
    height: 60,
    marginTop: -10,
  },
  viewMoreText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#3D7A6D",
  },
  happinessIntro: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(30, 53, 47, 0.5)",
    lineHeight: 22,
    marginBottom: 30,
  },
  sectionHeaderInside: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 16,
    marginTop: 10,
  },
  sectionTitleSmall: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "rgba(30, 53, 47, 0.8)",
    letterSpacing: -0.3,
  },
  actionGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  actionItem: {
    alignItems: "center",
    gap: 12,
  },
  actionIconBg: {
    width: 70,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "rgba(30, 53, 47, 0.6)",
    marginTop: 4,
  },
  allExercisesBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(142, 201, 192, 0.15)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  allExercisesBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: "#3D7A6D",
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "rgba(30, 53, 47, 0.05)",
    marginTop: 10,
    marginBottom: 30,
  },
  featuredCard: {
    height: 240,
    borderRadius: 32,
    overflow: "hidden",
    marginBottom: 20,
    backgroundColor: "#F5F5F5",
  },
  featuredImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  featuredGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  featuredContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    gap: 8,
  },
  featuredBadge: {
    backgroundColor: "rgba(255,255,255,0.25)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  featuredBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  featuredTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    color: "#FFFFFF",
  },
  featuredDesc: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    lineHeight: 20,
  },
  featuredFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  featuredTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  featuredTimeText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "#FFFFFF",
  },
  featuredPlay: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  floatingPlayer: {
    position: "absolute",
    bottom: 100,
    left: 24,
    right: 24,
    backgroundColor: "#1E352F",
    borderRadius: 30,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  playerMain: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  playerThumb: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  playerInfo: {
    flex: 1,
    gap: 2,
  },
  playerLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.4)",
  },
  playerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
  },
  playerProgressRow: {
    marginTop: 6,
  },
  playerProgressBar: {
    height: 3,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 2,
    width: '100%',
  },
  playerProgressFill: {
    height: '100%',
    backgroundColor: "#8EC9C0",
    borderRadius: 2,
  },
  playerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    marginBottom: 12,
    color: "#1E352F",
    letterSpacing: -0.5,
  },
  practiceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#4A9B8E",
    shadowColor: "#4A9B8E",
    shadowRadius: 10,
    shadowOpacity: 0.8,
  },
  activitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  activityCard: {
    width: CARD_WIDTH,
    height: 190,
    position: 'relative',
  },
  activityCardInner: {
    flex: 1,
    borderRadius: 32,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(30, 53, 47, 0.05)",
  },
  activityImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  activityContentOverlayTwoCol: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    gap: 10,
  },
  activityIconGlassSmallTwoCol: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  activityTitleTwoCol: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: "#FFFFFF",
    letterSpacing: -0.3,
  },
  activitySubTwoCol: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: "rgba(255,255,255,0.7)",
  },
  activityPlayBadgeTwoCol: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  activityIconBg: {
    width: 68,
    height: 68,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  activityTextContent: {
    gap: 6,
  },
  activityMeta: {
    marginBottom: 4,
  },
  activityTime: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    color: "#3D7A6D",
    letterSpacing: 1,
    opacity: 0.6,
  },
  activityTitleLight: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#1E352F",
    letterSpacing: -0.5,
  },
  activitySubLight: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "rgba(30, 53, 47, 0.4)",
  },
  tipsCard: {
    marginTop: 10,
    padding: 28,
    flexDirection: "row",
    gap: 24,
  },
  tipsIconBg: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "rgba(245, 208, 128, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(245, 208, 128, 0.3)",
  },
  tipsTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#F5D080",
    letterSpacing: -0.3,
  },
  tipsText: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.65)",
    lineHeight: 24,
  },
  tipsAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  tipsActionText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    color: "#F5D080",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  modalContent: {
    width: "100%",
    padding: 36,
    alignItems: "center",
    gap: 28,
  },
  modalLogoContainer: {
    width: 90,
    height: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  modalLogo: {
    width: 64,
    height: 64,
    borderRadius: 18,
  },
  modalTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "#FFFFFF",
    textAlign: "center",
  },
  modalText: {
    fontFamily: "Inter_400Regular",
    fontSize: 17,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
    lineHeight: 26,
  },
  modalPrimaryBtn: {
    width: "100%",
    borderRadius: 22,
    overflow: "hidden",
  },
  modalBtnGradient: {
    paddingVertical: 20,
    alignItems: "center",
  },
  modalPrimaryBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    color: '#FFFFFF',
  },
  modalSecondaryBtn: {
    paddingVertical: 6,
  },
  modalSecondaryBtnText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: "rgba(255,255,255,0.4)",
  },
  tipCard: {
    marginTop: 40,
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    padding: 28,
    borderWidth: 1,
    borderColor: "rgba(30, 53, 47, 0.06)",
    overflow: "hidden",
    shadowColor: "rgba(30, 53, 47, 0.05)",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 2,
  },
  tipGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  tipIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: "rgba(142, 201, 192, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  tipTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#1E352F",
    letterSpacing: -0.3,
  },
  tipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: "rgba(30, 53, 47, 0.7)",
    lineHeight: 24,
    fontStyle: "italic",
  },
  tipDivider: {
    height: 1,
    backgroundColor: "rgba(30, 53, 47, 0.05)",
    marginVertical: 16,
  },
  tipFooter: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    color: "rgba(30, 53, 47, 0.3)",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  pageEnd: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    marginTop: 60,
    marginBottom: 20,
    opacity: 0.8,
  },
  endLine: {
    height: 1,
    width: 60,
    backgroundColor: "rgba(30, 53, 47, 0.08)",
  },
});
