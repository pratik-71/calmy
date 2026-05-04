import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  ScrollView,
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



const IMPACT_STATS = [
  { value: "40%", label: "Stress Reduction" },
  { value: "52%", label: "Focus Improvement" },
  { value: "3x", label: "Better Sleep Quality" },
];

const REVIEWS = [
  {
    name: "Dr. Elena G.",
    role: "Psychologist",
    text: "The clinical accuracy of these exercises is impressive. My patients report immediate relief.",
    stars: 5,
  },
  {
    name: "Mark T.",
    role: "Manager",
    text: "I use the Box Breathing before every meeting. It's a game changer for my focus and skin clarity.",
    stars: 5,
  },
  {
    name: "Sarah L.",
    role: "Yoga Instructor",
    text: "Beautiful interface and the haptic feedback makes breathing so much more intuitive.",
    stars: 5,
  },
  {
    name: "Jason W.",
    role: "Software Engineer",
    text: "The only app that actually helps me wind down after a long day of coding. 5 stars!",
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

const SCREEN_WIDTH = Dimensions.get("window").width;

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
          <Text style={styles.premiumLabel}>Calmy Premium</Text>
          <Text style={styles.heroTitle}>
            Unlock Your Full{"\n"}Potential
          </Text>
        </View>

        <View style={styles.impactStats}>
          {IMPACT_STATS.map((stat, i) => (
            <View key={i} style={styles.impactStatItem}>
              <View style={styles.impactBadge}>
                <Ionicons name="trending-up" size={12} color={Colors.primaryLight} />
                <Text style={styles.impactStatValue}>{stat.value}</Text>
              </View>
              <Text style={styles.impactStatLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.carouselContainer}>
          <Text style={styles.sectionLabel}>Real results from our community</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={SCREEN_WIDTH * 0.8 + 16}
            decelerationRate="fast"
            contentContainerStyle={styles.carouselContent}
          >
            {REVIEWS.map((review, i) => (
              <View key={i} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>{review.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewName}>{review.name}</Text>
                    <Text style={styles.reviewRole}>{review.role}</Text>
                  </View>
                  <StarRow count={review.stars} />
                </View>
                <Text style={styles.reviewText}>&ldquo;{review.text}&rdquo;</Text>
              </View>
            ))}
          </ScrollView>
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
    letterSpacing: -0.8,
    textAlign: "center",
    lineHeight: 42,
    marginTop: 8,
  },
  impactStats: {
    flexDirection: "row",
    gap: 12,
    justifyContent: "center",
    marginTop: 10,
  },
  impactStatItem: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  impactBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  impactStatValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    color: Colors.primaryLight,
  },
  impactStatLabel: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    color: "rgba(255,255,255,0.5)",
    textAlign: "center",
  },
  carouselContainer: {
    marginVertical: 10,
  },
  carouselContent: {
    paddingRight: 40,
    gap: 16,
    marginTop: 12,
  },
  sectionLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    color: "rgba(255,255,255,0.5)",
    textTransform: "uppercase",
    letterSpacing: 1,
    paddingHorizontal: 4,
  },
  reviewCard: {
    width: SCREEN_WIDTH * 0.8,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 20,
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  reviewAvatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    color: Colors.white,
  },
  reviewName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    color: Colors.white,
  },
  reviewRole: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    color: "rgba(255,255,255,0.4)",
  },
  reviewText: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    lineHeight: 22,
    fontStyle: "italic",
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
