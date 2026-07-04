import { useState, useMemo } from "react";
import { View, Pressable, Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { compose } from "../src/lib/claude";
import { Screen, H1, H2, Body, Muted, Card, Button, Field, Input, Pill, Empty } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";

export default function Books() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const saveGenerated = useStore((s) => s.saveGenerated);

  const eligible = useMemo(() => data.content.filter((x) => x.aiConsent !== false && (x.note || x.transcript || x.title)), [data.content]);
  const [selected, setSelected] = useState([]);
  const [theme, setTheme] = useState("");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);

  const toggle = (id) => setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const generate = async () => {
    const chosen = selected.length ? eligible.filter((x) => selected.includes(x.id)) : eligible;
    if (!chosen.length) return Alert.alert("Nothing to weave", "Preserve a few memories first, then return here.");
    setBusy(true);
    setDraft("");
    try {
      const corpus = chosen.map((x) => `• ${[x.title, x.note, x.transcript].filter(Boolean).join(" — ")}`).join("\n").slice(0, 6000);
      const instruction = theme.trim()
        ? `Weave a short memoir chapter around the theme "${theme.trim()}", drawing only on these memories.`
        : `Weave a short memoir chapter that gathers these memories into a warm, first-person reflection.`;
      const text = await compose(instruction, corpus);
      setDraft(text || "");
    } catch (e) {
      Alert.alert("Couldn't compose", "The assistant is unavailable right now. Make sure the edge function is deployed, then try again.");
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      await saveGenerated({ title: theme.trim() ? `Memoir — ${theme.trim()}` : "A memoir chapter", note: draft, tags: ["memoir"] });
      Alert.alert("Saved to your vault", "This chapter is now a memory you can revisit or schedule.");
      router.back();
    } catch (e) {
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4 }}>Memoir</H1>
      <Muted style={{ marginBottom: 18 }}>
        Let the assistant weave your memories into a chapter — in your own spirit, only from what you&apos;ve preserved.
      </Muted>

      {eligible.length === 0 ? (
        <Empty title="No memories to weave yet" body="Preserve a few notes or voice memories (with AI turned on) and they can become a chapter." />
      ) : (
        <>
          <Field label="Theme (optional)" hint="e.g. fatherhood, our home, the things I believe">
            <Input value={theme} onChangeText={setTheme} placeholder="What should this chapter be about?" />
          </Field>

          <H2 style={{ marginTop: 4, marginBottom: 8 }}>Draw from</H2>
          <Muted style={{ marginBottom: 10 }}>Tap to choose specific memories, or leave all unselected to use everything eligible.</Muted>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 16 }}>
            {eligible.map((x) => <Pill key={x.id} label={x.title} active={selected.includes(x.id)} onPress={() => toggle(x.id)} />)}
          </View>

          <Button title={busy ? "Weaving…" : "✦ Compose a chapter"} onPress={generate} loading={busy} />

          {draft ? (
            <Card style={{ marginTop: 18 }}>
              <Body style={{ fontFamily: font.body, lineHeight: 25 }}>{draft}</Body>
            </Card>
          ) : null}

          {draft ? (
            <View style={{ marginTop: 14, flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
              <Button title="Regenerate" variant="ghost" onPress={generate} />
              <Button title="Save to vault" onPress={save} loading={saving} />
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}
