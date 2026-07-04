import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { Screen, H1, H2, Body, Muted, Card, Button, Field, Input, Pill, Divider, Empty } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";

const REL = ["Spouse", "Sibling", "Friend", "Child", "Lawyer", "Other"];

export default function LegacyPlan() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const addExecutor = useStore((s) => s.addExecutor);
  const removeExecutor = useStore((s) => s.removeExecutor);

  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [relationship, setRelationship] = useState(REL[0]);
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await addExecutor({ name: name.trim(), relationship, email: email.trim() || undefined });
      setName(""); setEmail(""); setAdding(false);
    } catch (e) {
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const del = (ex) =>
    Alert.alert("Remove executor", `Remove ${ex.name}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => removeExecutor(ex.id) },
    ]);

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 4 }}>Legacy plan</H1>
      <Muted style={{ marginBottom: 18 }}>
        Decide who helps carry your wishes forward, and how your messages find their way.
      </Muted>

      <Card style={{ marginBottom: 18, backgroundColor: "rgba(240,227,204,0.5)" }}>
        <H2 style={{ fontSize: 16, marginBottom: 6 }}>How release works</H2>
        <Muted style={{ lineHeight: 20 }}>
          Messages you schedule stay private until their moment — a date, a milestone, or a trusted
          confirmation. An executor is someone you trust to confirm that moment has come. This screen
          records your wishes; the actual release is handled securely on your behalf.
        </Muted>
      </Card>

      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <H2>Executors</H2>
        {!adding ? <Button title="＋ Add" onPress={() => setAdding(true)} style={{ paddingVertical: 8, paddingHorizontal: 15 }} /> : null}
      </View>

      {adding && (
        <Card style={{ marginBottom: 14 }}>
          <Field label="Name"><Input value={name} onChangeText={setName} placeholder="Someone you trust" /></Field>
          <Field label="Relationship">
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {REL.map((r) => <Pill key={r} label={r} active={relationship === r} onPress={() => setRelationship(r)} />)}
            </View>
          </Field>
          <Field label="Email (optional)"><Input value={email} onChangeText={setEmail} placeholder="them@example.com" autoCapitalize="none" keyboardType="email-address" /></Field>
          <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
            <Button title="Cancel" variant="ghost" onPress={() => setAdding(false)} />
            <Button title="Save" onPress={save} loading={busy} disabled={!name.trim()} />
          </View>
        </Card>
      )}

      {data.executors.length === 0 && !adding ? (
        <Empty title="No executors yet" body="Name someone you trust to help your messages reach the people they're meant for." />
      ) : (
        <View style={{ gap: 10 }}>
          {data.executors.map((ex) => (
            <Card key={ex.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <View style={{ flex: 1 }}>
                  <Body style={{ fontFamily: font.display, fontSize: 16 }}>{ex.name}</Body>
                  <Muted style={{ marginTop: 2 }}>{ex.relationship}{ex.email ? ` · ${ex.email}` : ""}</Muted>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Pill label={ex.status} />
                  <Pressable onPress={() => del(ex)} style={{ marginTop: 4 }}><Muted style={{ color: c.clay }}>Remove</Muted></Pressable>
                </View>
              </View>
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
