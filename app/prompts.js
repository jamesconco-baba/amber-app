import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { Screen, H1, Body, Muted, Card } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";

const GROUPS = [
  {
    title: "For the people you love",
    prompts: [
      "What do you most want them to know about how you felt about them?",
      "Describe the day they came into your life.",
      "What hopes do you hold for who they'll become?",
    ],
  },
  {
    title: "Your story",
    prompts: [
      "Where did you grow up, and what did it smell and sound like?",
      "What's a decision that changed the course of your life?",
      "What did you believe at twenty that you no longer believe?",
    ],
  },
  {
    title: "Wisdom & belief",
    prompts: [
      "What have you learned about forgiveness?",
      "What does a good life mean to you now?",
      "What would you tell someone at the start of something hard?",
    ],
  },
];

export default function Prompts() {
  const router = useRouter();
  const open = (prompt) => router.push({ pathname: "/add", params: { prompt } });

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4 }}>Need a spark?</H1>
      <Muted style={{ marginBottom: 20 }}>Tap a prompt to start a memory around it.</Muted>

      {GROUPS.map((g) => (
        <View key={g.title} style={{ marginBottom: 20 }}>
          <Body style={{ fontFamily: font.semi, fontSize: 12, letterSpacing: 1, textTransform: "uppercase", color: c.clay, marginBottom: 10 }}>{g.title}</Body>
          <View style={{ gap: 10 }}>
            {g.prompts.map((p) => (
              <Pressable key={p} onPress={() => open(p)}>
                <Card><Body style={{ fontFamily: font.display, fontSize: 16, lineHeight: 23 }}>{p}</Body></Card>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}
