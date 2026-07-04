import { useMemo, useState } from "react";
import { View, Pressable, Image, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Button, Pill, Empty, Input } from "../../src/components/ui";
import { colors as c, font } from "../../src/lib/theme";
import { formatDate, TYPE_GLYPH, TYPE_LABEL } from "../../src/lib/media";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "voice", label: "Voice" },
  { key: "letter", label: "Letters" },
  { key: "photo", label: "Photos" },
  { key: "video", label: "Video" },
  { key: "document", label: "Docs" },
];

export default function Vault() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  const items = useMemo(() => {
    return data.content.filter((it) => {
      if (filter !== "all" && it.type !== filter) return false;
      if (!q.trim()) return true;
      const hay = `${it.title} ${it.note || ""} ${(it.tags || []).join(" ")}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [data.content, filter, q]);

  return (
    <Screen>
      <View style={{ marginTop: 12, marginBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <H1>Your vault</H1>
        <Button title="＋ Add" onPress={() => router.push("/add")} style={{ paddingVertical: 9, paddingHorizontal: 16 }} />
      </View>

      <Input value={q} onChangeText={setQ} placeholder="Search memories…" style={{ marginBottom: 12 }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
        {FILTERS.map((f) => (
          <Pill key={f.key} label={f.label} active={filter === f.key} onPress={() => setFilter(f.key)} />
        ))}
      </ScrollView>

      {items.length === 0 ? (
        <Empty
          title={data.content.length ? "Nothing matches that" : "Your vault is waiting"}
          body={data.content.length ? "Try another search or filter." : "Record a voice note, write a letter, or add a photo to begin."}
        >
          {!data.content.length ? <Button title="Preserve your first memory" onPress={() => router.push("/add")} /> : null}
        </Empty>
      ) : (
        <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
          {items.map((it) => {
            const photo = it.media.find((m) => m.kind === "photo");
            return (
              <Pressable key={it.id} onPress={() => router.push(`/memory/${it.id}`)} style={{ width: "48.5%", marginBottom: 14 }}>
                <Card style={{ padding: 12 }}>
                  {photo ? (
                    <Image source={{ uri: photo.url }} style={{ width: "100%", height: 110, borderRadius: 12, marginBottom: 10 }} />
                  ) : (
                    <View style={{ height: 110, borderRadius: 12, marginBottom: 10, backgroundColor: c.amberWash, alignItems: "center", justifyContent: "center" }}>
                      <Body style={{ fontSize: 34, color: c.clay }}>{TYPE_GLYPH[it.type]}</Body>
                    </View>
                  )}
                  <Muted style={{ fontSize: 11 }}>
                    {TYPE_LABEL[it.type]}{it.media.length > 1 ? ` · ${it.media.length} files` : ""}
                  </Muted>
                  <Body numberOfLines={2} style={{ fontFamily: font.display, fontSize: 15.5, marginTop: 2 }}>{it.title}</Body>
                  <Muted style={{ fontSize: 11, marginTop: 3 }}>{formatDate(it.createdAt)}</Muted>
                </Card>
              </Pressable>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
