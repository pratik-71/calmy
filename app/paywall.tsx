import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import * as Haptics from "expo-haptics";

const TRUST_STATS = [
  { value: "250K+", label: "Active users" },
  { value: "4.9", label: "App rating" },
  { value: "92%", label: "Feel calmer" },
  { value: "#1", label: "Wellness app" },
];

const REVIEWS = [
  {
    name: "Sarah M.",
    avatar: "S",
    text: "My anxiety has dropped noticeably after just 2 weeks. The breathing exercises really work.",
    stars: 5,
  },
  {
    name: "James K.",
    avatar: "J",
    text: "Best wellness investment I've made. I sleep better and feel more focused at work.",
    stars: 5,
  },
  {
    name: "Priya R.",
    avatar: "P",
    text: "The daily streaks keep me coming back. I've done 30 days in a row now!",
    stars: 5,
  },
];

function StarRow({ count }: { count: number }) {
  return (
    <View style={{ flexDirection: "row", gap: 3 }}>
      {Array.from({ length: count }).map((_, i) => (
        <Ionicons key={i} name="star" size={13} color="#F5C842" />
      ))}
    </View>
  );
}

function PulseRing() {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.25, duration: 1500, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 1500, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.1, duration: 1500, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 0.4, duration: 1500, useNativeDriver: true }),
        ]),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[styles.pulseRing, { transform: [{ scale }], opacity }]}
    />
  );
}

export default function PaywallScreen() {
  const insets = useSafeAreaInsets();
  const { setPremium, isPremium } = useApp();

  const handleSubscribe = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setPremium(true);
    router.back();
  };

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom + 16;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1A2E35", "#2A4A56", "#1E3840"]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 16, paddingBottom: botPad },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.closeRow}>
          <View style={{ flex: 1 }} />
          <Pressable
            style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.7 }]}
            onPress={() => router.back()}
          >
            <Ionicons name="close" size={20} color="rgba(255,255,255,0.7)" />
          </Pressable>
        </View>

        <View style={styles.heroSection}>
          <View style={styles.crownContainer}>
            <PulseRing />
            <LinearGradient
              colors={["#F5D080", "#F5A23A"]}
              style={styles.crownBadge}
            >
              <Ionicons name="diamond" size={36} color="#FFF" />
            </LinearGradient>
          </View>
          <Text style={styles.premiumLabel}>StressBuddy Premium</Text>
          <Text style={styles.heroTitle}>
            Trusted by{"\n"}250,000+ people
          </Text>
          <Text style={styles.heroSub}>
            Join the world's fastest-growing mindfulness community
          </Text>
        </View>

        <View style={styles.trustStats}>
          {TRUST_STATS.map((stat, i) => (
            <View key={i} style={styles.trustStatItem}>
              <Text style={styles.trustStatValue}>{stat.value}</Text>
              <Text style={styles.trustStatLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.ratingRow}>
          <StarRow count={5} />
          <Text style={styles.ratingText}>4.9 out of 5 · 48,291 ratings</Text>
        </View>

        <View style={styles.reviewsSection}>
          <Text style={styles.sectionLabel}>What people are saying</Text>
          {REVIEWS.map((review, i) => (
            <View key={i} style={styles.reviewCard}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewAvatar}>
                  <Text style={styles.reviewAvatarText}>{review.avatar}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewName}>{review.name}</Text>
                  <StarRow count={review.stars} />
                </View>
                <Ionicons name="checkmark-circle" size={16} color={Colors.primaryLight} />
              </View>
              <Text style={styles.reviewText}>{review.text}</Text>
            </View>
          ))}
        </View>

        <View style={styles.pricingSection}>
          <View style={styles.pricingCard}>
            <LinearGradient
              colors={["rgba(255,255,255,0.12)", "rgba(255,255,255,0.06)"]}
              style={styles.pricingGradient}
            >
              <View style={styles.pricingBestValue}>
                <Text style={styles.pricingBestValueText}>MOST POPULAR</Text>
              </View>
              <View style={styles.pricingTop}>
                <View>
                  <Text style={styles.pricingPeriod}>Annual</Text>
                  <Text style={styles.pricingPrice}>$3.99<Text style={styles.pricingPer}>/month</Text></Text>
                  <Text style={styles.pricingBilled}>Billed $47.99/year</Text>
                </View>
                <View style={styles.pricingSavings}>
                  <Text style={styles.pricingSavingsText}>Save 60%</Text>
                </View>
              </View>
            </LinearGradient>
          </View>

          <View style={[styles.pricingCard, styles.pricingCardSmall]}>
            <View style={styles.pricingSmallContent}>
              <Text style={styles.pricingPeriodSmall}>Monthly</Text>
              <Text style={styles.pricingPriceSmall}>$9.99<Text style={styles.pricingPerSmall}>/mo</Text></Text>
            </View>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.subscribeBtn,
            pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
          ]}
          onPress={handleSubscribe}
        >
          <LinearGradient
            colors={["#F5D080", "#F5A23A"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.subscribeBtnGradient}
          >
            <Ionicons name="diamond" size={18} color="#7A4A00" />
            <Text style={styles.subscribeBtnText}>
              {isPremium ? "Already Premium" : "Start Free Trial"}
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={styles.trialNote}>
          7-day free trial · Cancel anytime · No commitment
        </Text>

        <View style={styles.footer}>
          <Pressable onPress={() => router.back()}>
            <Text style={styles.footerLink}>Restore Purchase</Text>
          </Pressable>
          <Text style={styles.footerDot}>·</Text>
          <Pressable>
            <Text style={styles.footerLink}>Privacy</Text>
          </Pressable>
          <Text style={styles.footerDot}>·</Text>
          <Pressable>
            <Text style={styles.footerLink}>Terms</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  closeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroSection: {
    alignItems: "center",
    gap: 10,
    paddingTop: 8,
  },
  crownContainer: {
    width: 100,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  pulseRing: {
    position: "absolute",
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F5D080",
  },
  crownBadge: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#F5A23A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 8,
  },
  premiumLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
    color: "#F5D080",
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 34,
    color: Colors.white,
    letterSpacing: -0.5,
    textAlign: "center",
    lineHeight: 40,
  },
  heroSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 15,
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    lineHeight: 22,
  },
  trustStats: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 16,
    justifyContent: "space-around",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  trustStatItem: { alignItems: "center", gap: 4 },
  trustStatValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  trustStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.55)",
    textAlign: "center",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "center",
  },
  ratingText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.6)",
  },
  reviewsSection: { gap: 10 },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  reviewCard: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  reviewAvatar: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
    color: Colors.white,
  },
  reviewName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: Colors.white,
    marginBottom: 2,
  },
  reviewText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    color: "rgba(255,255,255,0.75)",
    lineHeight: 20,
  },
  pricingSection: {
    flexDirection: "row",
    gap: 10,
  },
  pricingCard: {
    flex: 2,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "#F5D080",
  },
  pricingCardSmall: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    padding: 16,
  },
  pricingGradient: {
    padding: 18,
    gap: 12,
  },
  pricingBestValue: {
    backgroundColor: "#F5D080",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  pricingBestValueText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    color: "#7A4A00",
    letterSpacing: 0.8,
  },
  pricingTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  pricingPeriod: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "rgba(255,255,255,0.65)",
  },
  pricingPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  pricingPer: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.55)",
  },
  pricingBilled: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.5)",
  },
  pricingSavings: {
    backgroundColor: Colors.success,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pricingSavingsText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    color: Colors.white,
  },
  pricingSmallContent: { alignItems: "center", gap: 2 },
  pricingPeriodSmall: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.5)",
  },
  pricingPriceSmall: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "rgba(255,255,255,0.7)",
  },
  pricingPerSmall: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
  },
  subscribeBtn: {
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#F5A23A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  subscribeBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 18,
  },
  subscribeBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: "#7A4A00",
  },
  trialNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingBottom: 8,
  },
  footerLink: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.4)",
  },
  footerDot: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: "rgba(255,255,255,0.25)",
  },
});
