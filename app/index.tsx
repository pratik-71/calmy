import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useApp } from "@/context/AppContext";
import Colors from "@/constants/colors";

export default function Root() {
  const { isOnboarded } = useApp();

  if (isOnboarded === null) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.background }}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  if (!isOnboarded) {
    return <Redirect href="/login" />;
  }

  return <Redirect href="/(tabs)" />;
}
