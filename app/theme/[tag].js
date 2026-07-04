import { useState, useMemo } from "react";
import { View, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { compose } from "../../src/lib/claude";
import { Screen, H1, Body, Muted, Card, Button, Empty } from "../../src/components/ui";
import { colors as c, font } from "../../src/lib/theme";
import { formatDate, TYPE_LABEL } from "../../src/lib/media";

export default function ThemeView() {
  const { tag } = useLocalSearchParams();
  const label = decodeURIComponent(String(tag || ""));
  const router = useRouter();
  const data = useStore((s) => s.data);

  const items = useMemo(() => data.content.filter((it) => (it.tags || []).includes(label)), [data.content, label]);
  const [reflection, setReflection] = useState("");
  const [busy, setBusy] = useState(false);

  const reflect = async () => {
    const eligible = items.filter((x) => x.aiConsent !== false);
    if (!eligible.length) return Alert.alert("Nothing to reflect on", "These memories are set to stay out of AI answers.");
    setBusy(true);
    try {
      const corpus = eligible.map((x) => `• ${[x.title, x.note, x.transcript].filter(Boolean).join(" — ")}`).join("\n").slice(0, 6000);
      const text = await compose(`In two or three sentences, gently reflect on what these memories reveal about the theme "${label}".`, corpus);
      setReflection(text || "");
    } catch (e) {
      Alert.alert("Couldn't reflect", "The assistant is unavailable right now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Themes</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4, textTransform: "capitalize" }}>{label}</H1>
      <Muted style={{ marginBottom: 16 }}>{items.length} {items.length === 1 ? "memory" : "memories"}</Muted>

      <Button title={busy ? "Reflecting…" : "✦ Reflect on this theme"} variant="outline" onPress={reflect} loading={busy} style={{ marginBottom: 14 }} />
      {reflection ? (
        <Card style={{ marginBottom: 16, backgroundColor: "rgba(240,227,204,0.5)" }}>
          <Body style={{ fontStyle: "italic", lineHeight: 24 }}>{reflection}</Body>
        </Card>
      ) : null}

      {items.length === 0 ? (
        <Empty title="Empty theme" body="No memories carry this tag anymore." />
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((it) => (
            <Pressable key={it.id} onPress={() => router.push(`/memory/${it.id}`)}>
              <Card>
                <Muted style={{ fontSize: 11 }}>{TYPE_LABEL[it.type]} · {formatDate(it.createdAt)}</Muted>
                <Body style={{ fontFamily: font.display, fontSize: 16, marginTop: 3 }}>{it.title}</Body>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
