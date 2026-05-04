import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Animated,
  Easing,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useApp } from "@/context/AppContext";
import { makeRedirectUri } from "expo-auth-session";
import * as QueryParams from "expo-auth-session/build/QueryParams";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";
import { supabase } from "@/lib/supabase";

WebBrowser.maybeCompleteAuthSession(); // Required for web flows

function BreathingIllustration() {
  const scale1 = useRef(new Animated.Value(1)).current;
  const scale2 = useRef(new Animated.Value(1)).current;
  const scale3 = useRef(new Animated.Value(1)).current;
  const opacity1 = useRef(new Animated.Value(0.3)).current;
  const opacity2 = useRef(new Animated.Value(0.2)).current;
  const opacity3 = useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    const createPulse = (
      scaleAnim: Animated.Value,
      opacityAnim: Animated.Value,
      delay: number
    ) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 1.25,
              duration: 2200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: 0.12,
              duration: 2200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.parallel([
            Animated.timing(scaleAnim, {
              toValue: 1,
              duration: 2200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
              toValue: delay === 0 ? 0.3 : delay === 600 ? 0.2 : 0.1,
              duration: 2200,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      );
    };

    const a1 = createPulse(scale1, opacity1, 0);
    const a2 = createPulse(scale2, opacity2, 600);
    const a3 = createPulse(scale3, opacity3, 1200);

    a1.start();
    a2.start();
    a3.start();

    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, []);

  return (
    <View style={styles.illustration}>
      <Animated.View
        style={[
          styles.circle,
          styles.circle3,
          { transform: [{ scale: scale3 }], opacity: opacity3 },
        ]}
      />
      <Animated.View
        style={[
          styles.circle,
          styles.circle2,
          { transform: [{ scale: scale2 }], opacity: opacity2 },
        ]}
      />
      <Animated.View
        style={[
          styles.circle,
          styles.circle1,
          { transform: [{ scale: scale1 }], opacity: opacity1 },
        ]}
      />
      <View style={styles.circleCore}>
        <Ionicons name="leaf-outline" size={36} color={Colors.white} />
      </View>
    </View>
  );
}

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding } = useApp();

  const handleSkip = () => {
    completeOnboarding({
      userName: "Friend",
      sleepHour: 22,
      sleepMinute: 0,
      wakeHour: 7,
      wakeMinute: 0,
      breakInterval: 60,
    });
    router.replace("/(tabs)");
  };

  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        router.replace("/");
      }
    };
    checkSession();
  }, []);

  const handleContinue = () => {
    router.push("/onboarding");
  };

  const createSessionFromUrl = async (url: string) => {
    const { params, errorCode } = QueryParams.getQueryParams(url);

    if (errorCode) throw new Error(errorCode);
    const { access_token, refresh_token } = params;

    if (!access_token) return;

    const { data, error } = await supabase.auth.setSession({
      access_token,
      refresh_token,
    });
    if (error) throw error;
    
    // Automatically transition to the next step
    if (data.session) {
       router.replace("/");
    }
  };

  // Perform Google OAuth sign in
  const performOAuth = async () => {
    try {
      // 1. Configure the Redirect URI strictly using Expo makeRedirectUri
      // This will generate 'calmy://' in bare app, and 'exp://' in Expo Go.
      const redirectTo = makeRedirectUri({ scheme: "calmy" });

      // 2. Request the OAuth URL from Supabase
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error) throw error;

      // 3. Open that URL using the system's secure web browser
      const res = await WebBrowser.openAuthSessionAsync(
        data?.url ?? "",
        redirectTo
      );

      // 4. Handle the success callback!
      if (res.type === "success") {
        const { url } = res;
        await createSessionFromUrl(url);
      }
    } catch (err) {
      console.error("OAuth error:", err);
    }
  };

  return (
    <LinearGradient
      colors={["#F5F9F7", "#EBF5F1", "#DCF0EA"]}
      style={styles.container}
    >
      <View
        style={[
          styles.inner,
          {
            paddingTop: Platform.OS === "web" ? 67 : insets.top + 20,
            paddingBottom: Platform.OS === "web" ? 34 : insets.bottom + 20,
          },
        ]}
      >
        <View style={styles.header}>
          <Image 
            source={require("@/assets/logo.png")} 
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appName}>Calmy</Text>
          <Text style={styles.subtitle}>
            Your daily companion for{"\n"}peace of mind
          </Text>
        </View>

        <BreathingIllustration />

        <View style={styles.actions}>
          <Pressable
            style={({ pressed }) => [
              styles.googleButton,
              pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
            ]}
            onPress={performOAuth}
          >
            <View style={styles.googleInner}>
              <Ionicons name="logo-google" size={20} color={Colors.text} />
              <Text style={styles.googleText}>Continue with Google</Text>
            </View>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.skipButton,
              pressed && { opacity: 0.6 }
            ]}
            onPress={handleSkip}
          >
            <Text style={styles.skipText}>Skip for now</Text>
            <Ionicons name="arrow-forward" size={14} color={Colors.textMuted} />
          </Pressable>

          <Text style={styles.terms}>
            By continuing, you agree to our Terms &amp; Privacy Policy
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
  header: { alignItems: "center", gap: 8 },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 0,
    borderRadius: 20,
  },
  tagline: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    color: Colors.primary,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  appName: {
    fontFamily: "Inter_700Bold",
    fontSize: 36,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginTop: 4,
  },
  illustration: {
    alignItems: "center",
    justifyContent: "center",
    height: 260,
  },
  circle: {
    position: "absolute",
    borderRadius: 1000,
    backgroundColor: Colors.primary,
  },
  circle3: { width: 220, height: 220, opacity: 0.1 },
  circle2: { width: 165, height: 165, opacity: 0.18 },
  circle1: { width: 115, height: 115, opacity: 0.25 },
  circleCore: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  actions: { gap: 12, alignItems: "center" },
  googleButton: {
    width: "100%",
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingVertical: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  googleInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: Colors.text,
  },
  guestText: {
    fontFamily: "Inter_500Medium",
    fontSize: 15,
    color: Colors.textSecondary,
  },
  skipButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  skipText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    color: Colors.textMuted,
  },
  terms: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
  },
});
