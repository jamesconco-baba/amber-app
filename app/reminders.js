import { useEffect, useState } from "react";
import { View, Pressable, Switch, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { getPrefs, savePrefs, ensurePermission, syncReminders, sendPreview, FREQUENCIES, TIMES } from "../src/lib/notifications";
import { Screen, H1, H2, Body, Muted, Card, Button, Pill, Divider } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";

export default function Reminders() {
  const router = useRouter();
  const messages = useStore((s) => s.data.messages);
  const [prefs, setPrefs] = useState(null);

  useEffect(() => { getPrefs().then(setPrefs); }, []);

  const apply = async (next) => {
    setPrefs(next);
    await savePrefs(next);
    await syncReminders(messages);
  };

  const toggle = async (on) => {
    if (on) {
      const ok = await ensurePermission();
      if (!ok) {
        Alert.alert(
          "Notifications are off",
          "To receive gentle reminders, allow notifications for Amber in your device Settings."
        );
        return;
      }
    }
    await apply({ ...prefs, enabled: on });
  };

  const preview = async () => {
    const ok = await ensurePermission();
    if (!ok) return Alert.alert("Notifications are off", "Allow notifications for Amber first.");
    await sendPreview();
    Alert.alert("On its way", "Your preview reminder will appear in a few seconds.");
  };

  if (!prefs) {
    return (
      <Screen>
        <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
        <H1 style={{ marginTop: 8 }}>Reminders</H1>
      </Screen>
    );
  }

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4 }}>Reminders</H1>
      <Muted style={{ marginBottom: 18 }}>
        Gentle, private nudges to keep preserving — scheduled on your device, never shared.
      </Muted>

      <Card style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Body style={{ fontFamily: font.semi }}>Remind me to preserve memories</Body>
            <Muted style={{ marginTop: 2 }}>A quiet prompt, on your chosen rhythm.</Muted>
          </View>
          <Switch
            value={prefs.enabled}
            onValueChange={toggle}
            trackColor={{ false: c.line, true: c.amberSoft }}
            thumbColor={prefs.enabled ? c.amber : "#fff"}
          />
        </View>
      </Card>

      {prefs.enabled && (
        <>
          <H2 style={{ marginBottom: 10 }}>How often</H2>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 18 }}>
            {FREQUENCIES.map((f) => (
              <Pill key={f.key} label={f.label} active={prefs.frequency === f.key} onPress={() => apply({ ...prefs, frequency: f.key })} />
            ))}
          </View>

          <H2 style={{ marginBottom: 10 }}>Time of day</H2>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 20 }}>
            {TIMES.map((t) => (
              <Pill key={t.key} label={t.label} active={prefs.time === t.key} onPress={() => apply({ ...prefs, time: t.key })} />
            ))}
          </View>

          <Card style={{ marginBottom: 18, backgroundColor: "rgba(240,227,204,0.5)" }}>
            <Muted style={{ lineHeight: 20 }}>
              You&apos;ll also get a one-time reminder on the day any message you&apos;ve scheduled for a
              date is due to be shared.
            </Muted>
          </Card>

          <Button title="Send a preview reminder" variant="outline" onPress={preview} />
        </>
      )}

      <Divider />
      <Muted>
        Reminders live only on this device. If you reinstall Amber or switch phones, open this screen
        again to restore them.
      </Muted>
    </Screen>
  );
}
