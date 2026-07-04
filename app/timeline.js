import { useMemo } from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Empty } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";
import { formatDate, TYPE_LABEL, TYPE_GLYPH } from "../src/lib/media";

export default function Timeline() {
  const router = useRouter();
  const data = useStore((s) => s.data);

  const groups = useMemo(() => {
    const sorted = [...data.content].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const by = {};
    sorted.forEach((it) => {
      const y = new Date(it.createdAt).getFullYear() || "Undated";
      (by[y] = by[y] || []).push(it);
    });
    return Object.entries(by);
  }, [data.content]);

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4 }}>Timeline</H1>
      <Muted style={{ marginBottom: 20 }}>Everything you&apos;ve preserved, in the order it was given.</Muted>

      {groups.length === 0 ? (
        <Empty title="Nothing on the timeline yet" body="As you preserve memories, they'll gather here by year." />
      ) : (
        groups.map(([year, items]) => (
          <View key={year} style={{ marginBottom: 18 }}>
            <Body style={{ fontFamily: font.displaySemi, fontSize: 18, color: c.clay, marginBottom: 10 }}>{year}</Body>
            <View style={{ borderLeftWidth: 2, borderLeftColor: c.line, paddingLeft: 16, gap: 10 }}>
              {items.map((it) => (
                <Pressable key={it.id} onPress={() => router.push(`/memory/${it.id}`)} style={{ position: "relative" }}>
                  <View style={{ position: "absolute", left: -23, top: 16, width: 10, height: 10, borderRadius: 5, backgroundColor: c.amber, borderWidth: 2, borderColor: c.parchment }} />
                  <Card style={{ padding: 13 }}>
                    <Muted style={{ fontSize: 11 }}>{TYPE_GLYPH[it.type]}  {TYPE_LABEL[it.type]} · {formatDate(it.createdAt)}</Muted>
                    <Body style={{ fontFamily: font.display, fontSize: 16, marginTop: 3 }}>{it.title}</Body>
                    {it.note ? <Muted numberOfLines={2} style={{ marginTop: 3 }}>{it.note}</Muted> : null}
                  </Card>
                </Pressable>
              ))}
            </View>
          </View>
        ))
      )}
    </Screen>
  );
}
