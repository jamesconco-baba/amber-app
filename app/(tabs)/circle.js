import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Button, Empty } from "../../src/components/ui";
import { Avatar } from "../../src/components/Avatar";
import { colors as c, font } from "../../src/lib/theme";
import { formatDate } from "../../src/lib/media";

export default function Circle() {
  const router = useRouter();
  const data = useStore((s) => s.data);

  const forCount = (id) =>
    data.content.filter((x) => x.beneficiaryIds.includes(id)).length +
    data.messages.filter((m) => m.beneficiaryId === id).length;

  return (
    <Screen>
      <View style={{ marginTop: 12, marginBottom: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <H1>Legacy Circle</H1>
        <Button title="＋ Add" onPress={() => router.push("/circle/new")} style={{ paddingVertical: 9, paddingHorizontal: 16 }} />
      </View>
      <Muted style={{ marginBottom: 18 }}>The people you&apos;re preserving for. Tap anyone to add details.</Muted>

      <Pressable onPress={() => router.push("/family")} style={{ marginBottom: 16 }}>
        <Card style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "rgba(240,227,204,0.5)" }}>
          <View>
            <Body style={{ fontFamily: font.display, fontSize: 15.5 }}>Family tree</Body>
            <Muted style={{ marginTop: 1 }}>See the generations your story belongs to.</Muted>
          </View>
          <Muted style={{ color: c.clay }}>→</Muted>
        </Card>
      </Pressable>

      {data.beneficiaries.length === 0 ? (
        <Empty title="Your circle is empty" body="Add a child, grandchild, or loved one so you can address messages to them.">
          <Button title="Add your first person" onPress={() => router.push("/circle/new")} />
        </Empty>
      ) : (
        <View style={{ gap: 12 }}>
          {data.beneficiaries.map((b) => (
            <Pressable key={b.id} onPress={() => router.push(`/circle/${b.id}`)}>
              <Card>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <Avatar url={b.avatarUrl} name={b.name} size={46} />
                  <View style={{ flex: 1 }}>
                    <Body style={{ fontFamily: font.display, fontSize: 17 }}>{b.name}</Body>
                    <Muted>{b.relationship}</Muted>
                  </View>
                  <Muted style={{ color: c.clay }}>Edit →</Muted>
                </View>
                <Muted style={{ marginTop: 10 }}>
                  {b.email ? `${b.email} · ` : ""}{forCount(b.id)} item(s) for them
                </Muted>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}
