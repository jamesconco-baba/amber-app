import { useState } from "react";
import { View, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { Screen, H1, Body, Muted, Field, Input, Button } from "../src/components/ui";
import { AvatarPicker } from "../src/components/Avatar";
import { Logo } from "../src/components/Brand";

export default function Onboarding() {
  const router = useRouter();
  const { saveProfile, recordConsent, addContent, finishOnboarding } = useStore();
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState(undefined);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const finish = async () => {
    setBusy(true);
    try {
      await saveProfile(name.trim() || "You", avatar);
      await recordConsent();
      if (note.trim()) {
        await addContent({
          type: "letter",
          title: "A first note",
          note: note.trim(),
          tags: ["beginnings"],
          beneficiaryIds: [],
          media: [],
        });
      }
      await finishOnboarding();
      router.replace("/home");
    } catch (e) {
      setBusy(false);
      Alert.alert("Something went wrong", e?.message || "Please try again.");
    }
  };

  return (
    <Screen>
      <View style={{ marginTop: 24, marginBottom: 24 }}><Logo tagline /></View>
      <H1>Let&apos;s begin with you.</H1>
      <Muted style={{ marginTop: 8, marginBottom: 24 }}>
        This is your private space — a calm place to preserve your voice, words, and memories for
        the people you love.
      </Muted>

      <View style={{ marginBottom: 20 }}>
        <AvatarPicker name={name} preview={avatar} onPick={setAvatar} />
      </View>

      <Field label="Your name">
        <Input value={name} onChangeText={setName} placeholder="e.g. Adaeze Okafor" />
      </Field>

      <Field label="A first note (optional)" hint="A gentle place to start. You can add voice, photos, and more later.">
        <Input value={note} onChangeText={setNote} placeholder="Something you'd want them to hold onto…" multiline />
      </Field>

      <Button title="Enter my vault" onPress={finish} loading={busy} style={{ marginTop: 4 }} />
    </Screen>
  );
}
