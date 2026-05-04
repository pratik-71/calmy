import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { NativeTabs, Icon, Label } from "expo-router/unstable-native-tabs";
import { BlurView } from "expo-blur";
import { SymbolView } from "expo-symbols";
import { Feather, Ionicons } from "@expo/vector-icons";
import {
  Platform,
  StyleSheet,
  View,
  Pressable,
  Text,
} from "react-native";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { LinearGradient } from "expo-linear-gradient";

function NativeTabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <Icon sf={{ default: "house", selected: "house.fill" }} />
        <Label>Home</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="analytics">
        <Icon sf={{ default: "chart.bar", selected: "chart.bar.fill" }} />
        <Label>Analytics</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="streaks">
        <Icon sf={{ default: "flame", selected: "flame.fill" }} />
        <Label>Streaks</Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <Icon sf={{ default: "person", selected: "person.fill" }} />
        <Label>Profile</Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

const TAB_CONFIG = [
  {
    name: "index",
    label: "Home",
    icon: (focused: boolean) => (
      <Feather name="home" size={21} color={focused ? "#FFFFFF" : "rgba(30,53,47,0.45)"} />
    ),
  },
  {
    name: "analytics",
    label: "Insights",
    icon: (focused: boolean) => (
      <Ionicons name="bar-chart" size={20} color={focused ? "#FFFFFF" : "rgba(30,53,47,0.45)"} />
    ),
  },
  {
    name: "streaks",
    label: "Streaks",
    icon: (focused: boolean) => (
      <Ionicons name="flame" size={21} color={focused ? "#FFFFFF" : "rgba(30,53,47,0.45)"} />
    ),
  },
  {
    name: "profile",
    label: "Profile",
    icon: (focused: boolean) => (
      <Feather name="user" size={20} color={focused ? "#FFFFFF" : "rgba(30,53,47,0.45)"} />
    ),
  },
];

function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const bottomPad = Platform.OS === "android" ? 18 : insets.bottom + 12;

  return (
    <View style={[styles.outerContainer, { bottom: bottomPad }]}>
      <View style={styles.pill}>
        {Platform.OS === "ios" ? (
          <BlurView intensity={80} tint="light" style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, styles.pillBg]} />
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const tab = TAB_CONFIG[index];

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              style={styles.tabItem}
              android_ripple={null}
            >
              <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
                {isFocused && (
                  <LinearGradient
                    colors={["#4A9B8E", "#2D7A6F"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                )}
                {tab.icon(isFocused)}
              </View>
           
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function ClassicTabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ 
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="analytics" />
      <Tabs.Screen name="streaks" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}

const styles = StyleSheet.create({
  outerContainer: {
    position: "absolute",
    left: 28,
    right: 28,
    alignItems: "center",
  },
  pill: {
    flexDirection: "row",
    height: 72,
    borderRadius: 36,
    overflow: "hidden",
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(74, 155, 142, 0.13)",
    shadowColor: "#1E352F",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 14,
  },
  pillBg: {
    backgroundColor: "rgba(255, 253, 252, 0.97)",
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  iconWrapActive: {
    shadowColor: "#4A9B8E",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  tabLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    color: "rgba(30, 53, 47, 0.4)",
    letterSpacing: 0.2,
  },
  tabLabelActive: {
    color: "#2D7A6F",
    fontFamily: "Inter_600SemiBold",
  },
});
