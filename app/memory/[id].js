import { useState } from "react";
import { View, Pressable, Image, Alert, Linking } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAudioPlayer, setAudioModeAsync } from "expo-audio";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, H2, Body, Muted, Card, Button, Field, Input, Pill, Divider } from "../../src/components/ui";
import { colors as c, font } from "../../src/lib/theme";
import { formatDate, formatDuration, TYPE_LABEL, TYPE_GLYPH } from "../../src/lib/media";

function AudioItem({ url, durationSec }) {
  const player = useAudioPlayer(url);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    if (playing) { player.pause(); setPlaying(false); }
    else {
      try { setAudioModeAsync({ playsInSilentMode: true }); } catch {}
      player.seekTo(0); player.play(); setPlaying(true);
    }
  };
  return (
    <Card style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <Pressable onPress={toggle} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.ink, alignItems: "center", justifyContent: "center" }}>
        <Body style={{ color: c.parchment, fontSize: 16 }}>{playing ? "❚❚" : "▶"}</Body>
      </Pressable>
      <View style={{ flex: 1 }}>
        <Body style={{ fontFamily: font.semi }}>Voice note</Body>
        <Muted>{formatDuration(durationSec)}</Muted>
      </View>
    </Card>
  );
}

export default function MemoryDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const data = useStore((s) => s.data);
  const updateContent = useStore((s) => s.updateContent);
  const removeContent = useStore((s) => s.removeContent);
  const item = data.content.find((x) => x.id === id);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item?.title || "");
  const [note, setNote] = useState(item?.note || "");
  const [tags, setTags] = useState((item?.tags || []).join(", "));
  const [busy, setBusy] = useState(false);

  if (!item) {
    return (
      <Screen>
        <H1 style={{ marginTop: 24 }}>Not found</H1>
        <Button title="Back to vault" variant="outline" onPress={() => router.replace("/vault")} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  const save = async () => {
    setBusy(true);
    try {
      await updateContent(item.id, {
        title: title.trim() || item.title,
        note: note.trim() || undefined,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      setEditing(false);
    } catch (e) {
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const del = () =>
    Alert.alert("Delete memory", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => { await removeContent(item.id); router.replace("/vault"); } },
    ]);

  const benNames = item.beneficiaryIds
    .map((bid) => data.beneficiaries.find((b) => b.id === bid)?.name)
    .filter(Boolean);

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 14 }}>
        <Pressable onPress={() => router.back()}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
        <Muted>{TYPE_LABEL[item.type]} · {formatDate(item.createdAt)}</Muted>
      </View>

      {!editing ? (
        <>
          <H1 style={{ marginBottom: 14 }}>{item.title}</H1>

          <View style={{ gap: 12, marginBottom: 8 }}>
            {item.media.map((m, i) => {
              if (m.kind === "voice") return <AudioItem key={i} url={m.url} durationSec={m.durationSec} />;
              if (m.kind === "photo") return <Image key={i} source={{ uri: m.url }} style={{ width: "100%", height: 220, borderRadius: 16 }} />;
              return (
                <Card key={i} style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Body style={{ fontSize: 22, color: c.clay }}>{TYPE_GLYPH[m.kind]}</Body>
                  <Body style={{ flex: 1 }} numberOfLines={1}>{m.fileName || TYPE_LABEL[m.kind]}</Body>
                  <Button title="Open" variant="outline" onPress={() => m.url && Linking.openURL(m.url)} style={{ paddingVertical: 8, paddingHorizontal: 14 }} />
                </Card>
              );
            })}
          </View>

          {item.note ? (
            <View style={{ marginTop: 10, gap: 10 }}>
              <Card><Body>{item.note}</Body></Card>
            </View>
          ) : null}

          {item.transcript ? (
            <View style={{ marginTop: 14, gap: 10 }}>
              <Muted style={{ fontFamily: font.semi, letterSpacing: 1, textTransform: "uppercase", color: c.clay, fontSize: 11 }}>Transcript</Muted>
              <Card style={{ backgroundColor: "rgba(244,239,230,0.5)" }}><Body style={{ fontStyle: "italic", color: c.ink }}>{item.transcript}</Body></Card>
            </View>
          ) : null}

          {benNames.length ? <Muted style={{ marginTop: 14 }}>For {benNames.join(", ")}</Muted> : null}
          {item.tags.length ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 12 }}>
              {item.tags.map((t) => <Pill key={t} label={t} />)}
            </View>
          ) : null}

          <Divider />
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <Button title="Delete" variant="danger" onPress={del} />
            <Button title="Edit details" variant="outline" onPress={() => setEditing(true)} />
          </View>
        </>
      ) : (
        <>
          <H2 style={{ marginBottom: 14 }}>Edit details</H2>
          <Field label="Title"><Input value={title} onChangeText={setTitle} /></Field>
          <Field label="Note"><Input value={note} onChangeText={setNote} multiline /></Field>
          <Field label="Tags"><Input value={tags} onChangeText={setTags} placeholder="Comma separated" /></Field>
          <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
            <Button title="Cancel" variant="ghost" onPress={() => setEditing(false)} />
            <Button title="Save changes" onPress={save} loading={busy} />
          </View>
        </>
      )}
    </Screen>
  );
}
