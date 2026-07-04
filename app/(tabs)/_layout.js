import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors as c, font } from "../../src/lib/theme";

function icon(glyph) {
  return ({ color }) => <Text style={{ fontSize: 20, color }}>{glyph}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.ink,
        tabBarInactiveTintColor: c.sage,
        tabBarStyle: { backgroundColor: c.card, borderTopColor: c.line, height: 84, paddingTop: 8 },
        tabBarLabelStyle: { fontFamily: font.medium, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home", tabBarIcon: icon("⌂") }} />
      <Tabs.Screen name="vault" options={{ title: "Vault", tabBarIcon: icon("❑") }} />
      <Tabs.Screen name="circle" options={{ title: "Circle", tabBarIcon: icon("❍") }} />
      <Tabs.Screen name="assistant" options={{ title: "Assistant", tabBarIcon: icon("✦") }} />
      <Tabs.Screen name="settings" options={{ title: "You", tabBarIcon: icon("◔") }} />
    </Tabs>
  );
}
