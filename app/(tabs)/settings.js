import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, H2, Body, Muted, Card, Button, Field, Input, Divider } from "../../src/components/ui";
import { AvatarPicker } from "../../src/components/Avatar";

export default function Settings() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const saveProfile = useStore((s) => s.saveProfile);
  const signOut = useStore((s) => s.signOut);
  const [name, setName] = useState(data.profile?.name || "");
  const [avatar, setAvatar] = useState(undefined);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await saveProfile(name.trim() || data.profile?.name || "You", avatar);
      setAvatar(undefined);
      Alert.alert("Saved", "Your profile has been updated.");
    } catch (e) {
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <H1 style={{ marginTop: 12, marginBottom: 18 }}>You</H1>

      <Card style={{ marginBottom: 16 }}>
        <H2 style={{ marginBottom: 14 }}>Your profile</H2>
        <View style={{ marginBottom: 16 }}>
          <AvatarPicker url={data.profile?.avatarUrl} preview={avatar} name={name} onPick={setAvatar} />
        </View>
        <Field label="Name">
          <Input value={name} onChangeText={setName} />
        </Field>
        <Field label="Email">
          <Input value={data.profile?.email || ""} editable={false} style={{ opacity: 0.6 }} />
        </Field>
        <Button title="Save changes" onPress={save} loading={busy} />
      </Card>

      <Pressable onPress={() => router.push("/reminders")} style={{ marginBottom: 16 }}>
        <Card style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <H2 style={{ fontSize: 16 }}>Reminders</H2>
            <Muted style={{ marginTop: 2 }}>Gentle nudges to keep preserving.</Muted>
          </View>
          <Muted style={{ color: "#A9573F" }}>→</Muted>
        </Card>
      </Pressable>

      <Pressable onPress={() => router.push("/legacy-plan")} style={{ marginBottom: 16 }}>
        <Card style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <H2 style={{ fontSize: 16 }}>Legacy plan</H2>
            <Muted style={{ marginTop: 2 }}>Executors and how your messages are released.</Muted>
          </View>
          <Muted style={{ color: "#A9573F" }}>→</Muted>
        </Card>
      </Pressable>

      <Card style={{ marginBottom: 16 }}>
        <H2 style={{ marginBottom: 8 }}>How your data is stored</H2>
        <Muted>
          Your memories, photos, and voice notes live in your private storage, encrypted in
          transit. Only you can read or write your own content.
        </Muted>
      </Card>

      <Button title="Sign out" variant="outline" onPress={async () => { await signOut(); router.replace("/"); }} />
    </Screen>
  );
}
