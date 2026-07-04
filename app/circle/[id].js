import { useState } from "react";
import { View, Pressable, Alert } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Button, Field, Input, Pill, Divider } from "../../src/components/ui";
import { AvatarPicker } from "../../src/components/Avatar";

const RELATIONSHIPS = ["Daughter", "Son", "Grandchild", "Spouse", "Sibling", "Parent", "Friend", "Other"];

export default function EditMember() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const data = useStore((s) => s.data);
  const addBeneficiary = useStore((s) => s.addBeneficiary);
  const updateBeneficiary = useStore((s) => s.updateBeneficiary);
  const removeBeneficiary = useStore((s) => s.removeBeneficiary);

  const isNew = id === "new";
  const member = isNew ? null : data.beneficiaries.find((b) => b.id === id);

  const [name, setName] = useState(member?.name || "");
  const [relationship, setRelationship] = useState(member?.relationship || RELATIONSHIPS[0]);
  const [email, setEmail] = useState(member?.email || "");
  const [birthday, setBirthday] = useState(member?.birthday || "");
  const [notes, setNotes] = useState(member?.notes || "");
  const [avatar, setAvatar] = useState(undefined);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      const payload = {
        name: name.trim(),
        relationship,
        email: email.trim() || undefined,
        birthday: birthday.trim() || undefined,
        notes: notes.trim() || undefined,
      };
      if (isNew) await addBeneficiary(payload, avatar);
      else await updateBeneficiary(member.id, payload, avatar);
      router.back();
    } catch (e) {
      setBusy(false);
      Alert.alert("Couldn't save", e?.message || "Please try again.");
    }
  };

  const del = () =>
    Alert.alert("Remove from circle", `Remove ${member?.name}?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: async () => { await removeBeneficiary(member.id); router.back(); } },
    ]);

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: "#A9573F" }}>← Back</Muted></Pressable>
      <H1 style={{ marginTop: 8, marginBottom: 18 }}>{isNew ? "Add to your circle" : `Edit ${(member?.name || "").split(" ")[0]}`}</H1>

      <View style={{ marginBottom: 18 }}>
        <AvatarPicker url={member?.avatarUrl} preview={avatar} name={name} onPick={setAvatar} />
      </View>

      <Field label="Name"><Input value={name} onChangeText={setName} placeholder="Their full name" /></Field>

      <Field label="Relationship">
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {RELATIONSHIPS.map((r) => <Pill key={r} label={r} active={relationship === r} onPress={() => setRelationship(r)} />)}
        </View>
      </Field>

      <Field label="Email (optional)" hint="Where a release notification would eventually be sent.">
        <Input value={email} onChangeText={setEmail} placeholder="them@example.com" autoCapitalize="none" keyboardType="email-address" />
      </Field>
      <Field label="Date of birth (optional)" hint="Format: YYYY-MM-DD">
        <Input value={birthday} onChangeText={setBirthday} placeholder="1990-04-12" />
      </Field>
      <Field label="Notes & details" hint="Anything you'd like to remember about them.">
        <Input value={notes} onChangeText={setNotes} placeholder="Their story, what they mean to you…" multiline />
      </Field>

      <Button title={isNew ? "Add to circle" : "Save changes"} onPress={save} loading={busy} disabled={!name.trim()} />

      {!isNew && (
        <>
          <Divider />
          <Button title="Remove from circle" variant="danger" onPress={del} />
        </>
      )}
    </Screen>
  );
}
