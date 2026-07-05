import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { syncReminders } from "../src/lib/notifications";
import { Screen, H1, H2, Body, Muted, Card, Button, Field, Input, Pill, Divider, Empty } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";
import { formatDate } from "../src/lib/media";

const TRIGGERS = [
  { key: "immediate", label: "Available now" },
  { key: "date", label: "On a date" },
  { key: "milestone", label: "At a milestone" },
];

export default function Messenger() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const addMessage = useStore((s) => s.addMessage);
  const removeMessage = useStore((s) => s.removeMessage);

  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [trigger, setTrigger] = useState("date");
  const [releaseDate, setReleaseDate] = useState("");
  const [milestone, setMilestone] = useState("");
  const [busy, setBusy] = useState(false);

  const canSave = title.trim() && (trigger === "immediate" || (trigger === "date" ? releaseDate.trim() : milestone.trim()));

  const save = async () => {
    setBusy(true);
    try {
      await addMessage({
        title: title.trim(),
        note: note.trim() || undefined,
        beneficiaryId: beneficiaryId || undefined,
        trigger,
        releaseDate: trigger === "date" ? releaseDate.trim() : undefined,
        milestone: trigger === "milestone" ? milestone.trim() : undefined,
        status: "scheduled",
      });
      syncReminders(useStore.getState().data.messages);
      setTitle(""); setNote(""); setReleaseDate(""); setMilestone("");
    } catch (e) {
      Alert.alert("Couldn't schedule", e?.message || "Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 16 }}>
        <H1>Schedule a message</H1>
        <Pressable onPress={() => router.back()}><Muted style={{ fontSize: 22 }}>✕</Muted></Pressable>
      </View>

      <Card style={{ marginBottom: 20 }}>
        <Field label="Title"><Input value={title} onChangeText={setTitle} placeholder="A note for your graduation" /></Field>
        <Field label="Message (optional)"><Input value={note} onChangeText={setNote} placeholder="What you'd want them to hear…" multiline /></Field>

        {data.beneficiaries.length > 0 && (
          <Field label="For whom?">
            <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
              {data.beneficiaries.map((b) => (
                <Pill key={b.id} label={b.name} active={beneficiaryId === b.id} onPress={() => setBeneficiaryId(beneficiaryId === b.id ? "" : b.id)} />
              ))}
            </View>
          </Field>
        )}

        <Field label="When?">
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {TRIGGERS.map((t) => <Pill key={t.key} label={t.label} active={trigger === t.key} onPress={() => setTrigger(t.key)} />)}
          </View>
        </Field>

        {trigger === "date" && (
          <Field label="Release date" hint="Format: YYYY-MM-DD"><Input value={releaseDate} onChangeText={setReleaseDate} placeholder="2035-06-01" /></Field>
        )}
        {trigger === "milestone" && (
          <Field label="Milestone"><Input value={milestone} onChangeText={setMilestone} placeholder="Their wedding day" /></Field>
        )}

        <Button title="Schedule message" onPress={save} loading={busy} disabled={!canSave} />
      </Card>

      <H2 style={{ marginBottom: 12 }}>Scheduled</H2>
      {data.messages.length === 0 ? (
        <Empty title="Nothing scheduled yet" body="Tie a message to a date or a milestone, this year or decades from now." />
      ) : (
        <View style={{ gap: 10 }}>
          {data.messages.map((m) => {
            const to = data.beneficiaries.find((b) => b.id === m.beneficiaryId);
            return (
              <Card key={m.id}>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <Body style={{ fontFamily: font.semi, flex: 1 }}>{m.title}</Body>
                  <Pressable onPress={async () => { await removeMessage(m.id); syncReminders(useStore.getState().data.messages); }}><Muted style={{ color: c.clay }}>Remove</Muted></Pressable>
                </View>
                <Muted style={{ marginTop: 3 }}>
                  {to ? `For ${to.name} · ` : ""}
                  {m.trigger === "date" && m.releaseDate ? `Releases ${formatDate(m.releaseDate)}` : m.trigger === "milestone" ? `At: ${m.milestone}` : "Available now"}
                </Muted>
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
