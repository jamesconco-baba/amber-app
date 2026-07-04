import { useMemo } from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Empty } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";

export default function Memories() {
  const router = useRouter();
  const data = useStore((s) => s.data);

  const themes = useMemo(() => {
    const map = {};
    data.content.forEach((it) => (it.tags || []).forEach((t) => {
      const key = t.trim();
      if (!key) return;
      (map[key] = map[key] || []).push(it);
    }));
    return Object.entries(map).sort((a, b) => b[1].length - a[1].length);
  }, [data.content]);

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4 }}>Themes</H1>
      <Muted style={{ marginBottom: 20 }}>Your memories gathered by the threads that run through them.</Muted>

      {themes.length === 0 ? (
        <Empty title="No themes yet" body="Add tags to your memories (like 'wisdom' or 'family') and they'll group into themes here." />
      ) : (
        <View style={{ gap: 12 }}>
          {themes.map(([tag, items]) => (
            <Pressable key={tag} onPress={() => router.push(`/theme/${encodeURIComponent(tag)}`)}>
              <Card>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Body style={{ fontFamily: font.display, fontSize: 18, textTransform: "capitalize" }}>{tag}</Body>
                  <Muted style={{ color: c.clay }}>{items.length} →</Muted>
                </View>
                <Muted numberOfLines={1} style={{ marginTop: 4 }}>{items.map((i) => i.title).join(" · ")}</Muted>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
