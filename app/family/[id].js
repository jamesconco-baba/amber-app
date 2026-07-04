import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, Body, Muted, Button, Field, Input, Pill, Divider } from "../../src/components/ui";

const RELS = ["Parent", "Grandparent", "Partner", "Sibling", "Son", "Daughter", "Grandchild", "Other"];

export default function EditFamily() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const data = useStore((s) => s.data);
  const addFamilyMember = useStore((s) => s.addFamilyMember);
  const updateFamilyMember = useStore((s) => s.updateFamilyMember);
  const removeFamilyMember = useStore((s) => s.removeFamilyMember);

  const isNew = id === "new";
  const m = isNew ? null : data.family.find((x) => x.id === id);

  const [name, setName] = useState(m?.name || "");
  const [relationship, setRelationship] = useState(m?.relationship || RELS[0]);
  const [partnerName, setPartnerName] = useState(m?.partnerName || "");
  const [birthYear, setBirthYear] = useState(m?.birthYear || "");
  const [deathYear, setDeathYear] = useState(m?.deathYear || "");
  const [note, setNote] = useState(m?.note || "");
  const [beneficiaryId, setBeneficiaryId] = useState(m?.beneficiaryId || "");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const payload = {
        name: name.trim(), relationship, partnerName: partnerName.trim() || undefined,
        birthYear: birthYear.trim() || undefined, deathYear: deathYear.trim() || undefined,
        note: note.trim() || undefined, beneficiaryId: beneficiaryId || undefined,
      };
      if (isNew) await addFamilyMember(payload);
      else await updateFamilyMember(m.id, payload);
      router.back();
    } catch (e) {
      setBusy(false);
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    }
  };

  const del = () =>
    Alert.alert("Remove person", `Remove ${m?.name} from the tree?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: async () => { await removeFamilyMember(m.id); router.back(); } },
    ]);

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: "#A9573F" }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 18 }}>{isNew ? "Add to the tree" : `Edit ${(m?.name || "").split(" ")[0]}`}</H1>

      <Field label="Name"><Input value={name} onChangeText={setName} placeholder="Their name" /></Field>
      <Field label="Relationship to you">
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {RELS.map((r) => <Pill key={r} label={r} active={relationship === r} onPress={() => setRelationship(r)} />)}
        </View>
      </Field>
      <Field label="Partner (optional)"><Input value={partnerName} onChangeText={setPartnerName} placeholder="Their partner's name" /></Field>
      <View style={{ flexDirection: "row", gap: 12 }}>
        <View style={{ flex: 1 }}><Field label="Born"><Input value={birthYear} onChangeText={setBirthYear} placeholder="1958" keyboardType="number-pad" /></Field></View>
        <View style={{ flex: 1 }}><Field label="Died (if applicable)"><Input value={deathYear} onChangeText={setDeathYear} placeholder="—" keyboardType="number-pad" /></Field></View>
      </View>
      <Field label="A note (optional)"><Input value={note} onChangeText={setNote} placeholder="Who they were to you…" multiline /></Field>

      {data.beneficiaries.length > 0 && (
        <Field label="Link to someone in your circle (optional)">
          <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
            {data.beneficiaries.map((b) => (
              <Pill key={b.id} label={b.name} active={beneficiaryId === b.id} onPress={() => setBeneficiaryId(beneficiaryId === b.id ? "" : b.id)} />
            ))}
          </View>
        </Field>
      )}

      <Button title={isNew ? "Add to tree" : "Save changes"} onPress={save} loading={busy} disabled={!name.trim()} />
      {!isNew && (<><Divider /><Button title="Remove from tree" variant="danger" onPress={del} /></>)}
    </Screen>
  );
}
