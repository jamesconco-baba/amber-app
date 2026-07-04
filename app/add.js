import { useState, useEffect, useRef } from "react";
import { View, Pressable, Alert, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { useAudioRecorder, AudioModule, RecordingPresets, setAudioModeAsync } from "expo-audio";
import { useStore } from "../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Button, Field, Input, Pill } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";
import { typeFromMime, primaryType, formatDuration, TYPE_GLYPH } from "../src/lib/media";

export default function AddMemory() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const prompt = typeof params.prompt === "string" ? params.prompt : undefined;
  const data = useStore((s) => s.data);
  const addContent = useStore((s) => s.addContent);

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [tags, setTags] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [benIds, setBenIds] = useState([]);
  const [aiConsent, setAiConsent] = useState(true);
  const [busy, setBusy] = useState(false);

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => () => timerRef.current && clearInterval(timerRef.current), []);

  const addPhotos = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images", "videos"],
      allowsMultipleSelection: true,
      quality: 0.7,
    });
    if (res.canceled) return;
    const next = res.assets.map((a) => {
      const mime = a.mimeType || (a.type === "video" ? "video/mp4" : "image/jpeg");
      return { uri: a.uri, mimeType: mime, kind: typeFromMime(mime), fileName: a.fileName || undefined };
    });
    setAttachments((cur) => [...cur, ...next]);
    if (!title && next[0]?.fileName) setTitle(next[0].fileName.replace(/\.[^.]+$/, ""));
  };

  const addDoc = async () => {
    const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
    if (res.canceled) return;
    const a = res.assets[0];
    setAttachments((cur) => [...cur, { uri: a.uri, mimeType: a.mimeType || "application/octet-stream", kind: "document", fileName: a.name }]);
  };

  const startRec = async () => {
    const perm = await AudioModule.requestRecordingPermissionsAsync();
    if (!perm.granted) return Alert.alert("Microphone needed", "Allow microphone access to record a voice note.");
    try { await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }); } catch {}
    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecording(true);
    setSeconds(0);
    timerRef.current = setInterval(() => setSeconds((x) => x + 1), 1000);
  };

  const stopRec = async () => {
    timerRef.current && clearInterval(timerRef.current);
    await recorder.stop();
    try { await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }); } catch {}
    setRecording(false);
    const uri = recorder.uri;
    if (uri) {
      setAttachments((cur) => [...cur, { uri, mimeType: "audio/m4a", kind: "voice", durationSec: seconds }]);
    }
  };

  const removeAt = (i) => setAttachments((cur) => cur.filter((_, idx) => idx !== i));
  const toggleBen = (id) => setBenIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  const canSave = (title.trim() || attachments.length) && (attachments.length || note.trim());

  const save = async () => {
    setBusy(true);
    try {
      const kinds = attachments.map((m) => m.kind);
      await addContent({
        type: primaryType(kinds, note.trim().length > 0),
        title: title.trim() || "Untitled memory",
        note: note.trim() || undefined,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        beneficiaryIds: benIds,
        aiConsent,
        media: attachments,
      });
      router.back();
    } catch (e) {
      setBusy(false);
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    }
  };

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 16 }}>
        <H1>Preserve a memory</H1>
        <Pressable onPress={() => router.back()}><Muted style={{ fontSize: 22 }}>✕</Muted></Pressable>
      </View>

      <Muted style={{ marginBottom: 10 }}>Record your voice, add photos or documents, and write a note — combine as many as you like.</Muted>

      {prompt ? (
        <Card style={{ marginBottom: 12, backgroundColor: "rgba(240,227,204,0.5)" }}>
          <Muted style={{ fontFamily: font.semi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: c.clay }}>Reflecting on</Muted>
          <Body style={{ fontFamily: font.display, fontSize: 16, marginTop: 4, lineHeight: 23 }}>{prompt}</Body>
        </Card>
      ) : null}

      {attachments.length > 0 && (
        <View style={{ gap: 8, marginBottom: 12 }}>
          {attachments.map((m, i) => (
            <Card key={i} style={{ padding: 10, flexDirection: "row", alignItems: "center", gap: 10 }}>
              {m.kind === "photo" ? (
                <Image source={{ uri: m.uri }} style={{ width: 40, height: 40, borderRadius: 8 }} />
              ) : (
                <View style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: c.amberWash, alignItems: "center", justifyContent: "center" }}>
                  <Body style={{ color: c.clay }}>{TYPE_GLYPH[m.kind]}</Body>
                </View>
              )}
              <Body style={{ flex: 1 }} numberOfLines={1}>
                {m.fileName || (m.kind === "voice" ? `Voice note · ${formatDuration(m.durationSec)}` : m.kind)}
              </Body>
              <Pressable onPress={() => removeAt(i)}><Muted style={{ color: c.clay }}>Remove</Muted></Pressable>
            </Card>
          ))}
        </View>
      )}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
        {recording ? (
          <Button title={`■ Stop · ${formatDuration(seconds)}`} onPress={stopRec} />
        ) : (
          <Button title="◍ Record voice" variant="outline" onPress={startRec} />
        )}
        <Button title="＋ Photos / video" variant="outline" onPress={addPhotos} />
        <Button title="❧ Document" variant="outline" onPress={addDoc} />
      </View>

      <Field label="Title">
        <Input value={title} onChangeText={setTitle} placeholder="Give this memory a name" />
      </Field>
      <Field label="A note or letter (optional)">
        <Input value={note} onChangeText={setNote} placeholder="Write in your own words…" multiline />
      </Field>
      <Field label="Tags" hint="Comma-separated, e.g. wisdom, family">
        <Input value={tags} onChangeText={setTags} placeholder="wisdom, milestones" />
      </Field>

      {data.beneficiaries.length > 0 && (
        <Field label="Who is this for?" hint="Leave blank to keep it for your whole circle.">
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {data.beneficiaries.map((b) => (
              <Pill key={b.id} label={b.name} active={benIds.includes(b.id)} onPress={() => toggleBen(b.id)} />
            ))}
          </View>
        </Field>
      )}

      <Pressable onPress={() => setAiConsent(!aiConsent)}>
        <Card style={{ flexDirection: "row", gap: 10, marginBottom: 18, alignItems: "flex-start" }}>
          <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: aiConsent ? c.amber : c.line, backgroundColor: aiConsent ? c.amber : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
            {aiConsent ? <Body style={{ color: c.parchment, fontSize: 13 }}>✓</Body> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Body style={{ fontFamily: font.semi }}>Include in the AI Legacy Assistant</Body>
            <Muted style={{ marginTop: 2 }}>Turn off to keep this memory out of AI answers.</Muted>
          </View>
        </Card>
      </Pressable>

      <Button title="Save to vault" onPress={save} loading={busy} disabled={!canSave} />
    </Screen>
  );
}
