import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Easing,
  Pressable,
  Platform,
  Dimensions,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router, Redirect } from "expo-router";
import { useApp } from "@/context/AppContext";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import * as Haptics from "expo-haptics";
import { BlurView } from "expo-blur";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

export default function EntryScreen() {
  const { isOnboarded, userName, session } = useApp();
  const [isReady, setIsReady] = useState(false);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const orbScale = useRef(new Animated.Value(1)).current;
  const orbOpacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (isOnboarded && session) {
      // Start entry animations
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 20,
          friction: 7,
          useNativeDriver: true,
        }),
      ]).start();

      // Breathing orb loop
      Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(orbScale, {
              toValue: 1.2,
              duration: 4000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(orbOpacity, {
              toValue: 0.7,
              duration: 4000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(orbScale, {
              toValue: 1,
              duration: 4000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(orbOpacity, {
              toValue: 0.4,
              duration: 4000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      ).start();

      setIsReady(true);
    }
  }, [isOnboarded, session]);

  const handleEnter = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start(() => {
      router.replace("/(tabs)");
    });
  };

  // Initial Routing Logic
  return <Redirect href="/(tabs)" />;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1E352F", "#2A5D54", "#3D7A6D"]}
        style={StyleSheet.absoluteFill}
      />
      
      {/* Background Decorative Orbs */}
      <View style={styles.bgDecoration}>
        <View style={[styles.decorCircle, { top: -100, right: -50, width: 300, height: 300, backgroundColor: "rgba(91, 158, 143, 0.2)" }]} />
        <View style={[styles.decorCircle, { bottom: -50, left: -80, width: 250, height: 250, backgroundColor: "rgba(142, 201, 192, 0.15)" }]} />
      </View>

      <Animated.View 
        style={[
          styles.content, 
          { 
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }]
          }
        ]}
      >
        <View style={styles.header}>
          <Image 
            source={require("@/assets/logo.png")} 
            style={styles.logoImage} 
            resizeMode="contain"
          />
          <Text style={styles.logoText}>CALMY</Text>
        </View>

        <View style={styles.main}>
          <View style={styles.orbContainer}>
            <Animated.View 
              style={[
                styles.orb, 
                { 
                  transform: [{ scale: orbScale }],
                  opacity: orbOpacity
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.orbInner, 
                { 
                  transform: [{ scale: Animated.multiply(orbScale, 0.8) }],
                  opacity: 0.3
                }
              ]} 
            />
            <Ionicons name="flower-outline" size={60} color="#FFFFFF" style={styles.centerIcon} />
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.greeting}>Welcome back, {userName}</Text>
            <Text style={styles.tagline}>Take a deep breath. Your space is ready.</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.enterButton,
              pressed && { transform: [{ scale: 0.96 }] }
            ]}
            onPress={handleEnter}
          >
            {Platform.OS !== "web" ? (
              <BlurView intensity={30} tint="light" style={styles.blurBtn}>
                <Text style={styles.enterButtonText}>Begin Journey</Text>
                <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
              </BlurView>
            ) : (
              <View style={[styles.blurBtn, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
                <Text style={styles.enterButtonText}>Begin Journey</Text>
                <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
              </View>
            )}
          </Pressable>
          <Text style={styles.sessionCount}>Join thousands mindful today</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1E352F",
  },
  bgDecoration: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  decorCircle: {
    position: "absolute",
    borderRadius: 1000,
  },
  content: {
    flex: 1,
    paddingHorizontal: 30,
    paddingTop: Platform.OS === "web" ? 60 : 80,
    paddingBottom: 60,
    justifyContent: "space-between",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoImage: {
    width: 48,
    height: 48,
  },
  logoText: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    color: "#FFFFFF",
    letterSpacing: 3,
  },
  main: {
    alignItems: "center",
    gap: 40,
    width: "100%",
  },
  orbContainer: {
    width: 240,
    height: 240,
    alignItems: "center",
    justifyContent: "center",
  },
  orb: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#5B9E8F",
    shadowColor: "#5B9E8F",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 40,
    elevation: 20,
  },
  orbInner: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#FFFFFF",
  },
  centerIcon: {
    opacity: 0.9,
    zIndex: 10,
  },
  textContainer: {
    alignItems: "center",
    gap: 12,
  },
  greeting: {
    fontFamily: "Inter_700Bold",
    fontSize: 28,
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  tagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    maxWidth: 240,
    lineHeight: 24,
  },
  footer: {
    width: "100%",
    alignItems: "center",
    gap: 20,
  },
  enterButton: {
    width: "100%",
    height: 64,
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  blurBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  enterButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 18,
    color: "#FFFFFF",
  },
  sessionCount: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: "rgba(255,255,255,0.4)",
    letterSpacing: 0.5,
  },
});
