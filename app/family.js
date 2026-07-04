import { useMemo } from "react";
import { View, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../src/store/useStore";
import { Screen, H1, Body, Muted, Card, Button, Empty } from "../src/components/ui";
import { colors as c, font } from "../src/lib/theme";
import { initials } from "../src/lib/media";

const ELDER = /parent|mother|father|grand(mother|father|parent)|elder/i;
const DESC = /child|son|daughter|grandchild|grandson|granddaughter|niece|nephew/i;

function years(m) {
  if (m.birthYear || m.deathYear) return `${m.birthYear || "?"}${m.deathYear ? "–" + m.deathYear : ""}`;
  return "";
}

function Node({ m, onPress, highlight }) {
  return (
    <Pressable onPress={onPress}>
      <Card style={{ padding: 12, alignItems: "center", width: 132, backgroundColor: highlight ? c.amberWash : c.card, borderColor: highlight ? c.amberSoft : "rgba(32,48,46,0.06)" }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: highlight ? c.amberSoft : c.cardAlt, alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
          <Body style={{ fontFamily: font.display, color: c.ink }}>{initials(m.name)}</Body>
        </View>
        <Body numberOfLines={1} style={{ fontFamily: font.display, fontSize: 14, textAlign: "center" }}>{m.name}</Body>
        <Muted numberOfLines={1} style={{ fontSize: 11, textAlign: "center" }}>{m.relationship}</Muted>
        {years(m) ? <Muted style={{ fontSize: 10.5, marginTop: 1 }}>{years(m)}</Muted> : null}
      </Card>
    </Pressable>
  );
}

function Band({ label, children }) {
  return (
    <View style={{ marginBottom: 8 }}>
      <Muted style={{ fontFamily: font.semi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: c.clay, marginBottom: 8 }}>{label}</Muted>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ flexDirection: "row", gap: 10 }}>{children}</View>
      </ScrollView>
      <View style={{ alignItems: "center", marginVertical: 10 }}>
        <View style={{ width: 2, height: 16, backgroundColor: c.line }} />
      </View>
    </View>
  );
}

export default function Family() {
  const router = useRouter();
  const data = useStore((s) => s.data);

  const bands = useMemo(() => {
    const elders = [], peers = [], desc = [];
    data.family.forEach((m) => {
      if (ELDER.test(m.relationship)) elders.push(m);
      else if (DESC.test(m.relationship)) desc.push(m);
      else peers.push(m);
    });
    return { elders, peers, desc };
  }, [data.family]);

  const self = { name: data.profile?.name || "You", relationship: "You" };

  return (
    <Screen>
      <Pressable onPress={() => router.back()} style={{ marginTop: 8 }}><Muted style={{ color: c.clay }}>← Back</Muted></Pressable>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8, marginBottom: 4 }}>
        <H1>Family tree</H1>
        <Button title="＋ Add" onPress={() => router.push("/family/new")} style={{ paddingVertical: 9, paddingHorizontal: 16 }} />
      </View>
      <Muted style={{ marginBottom: 20 }}>The generations your memories belong to.</Muted>

      {data.family.length === 0 ? (
        <Empty title="Begin your family tree" body="Add parents, a partner, children — the people your story is woven through.">
          <Button title="Add the first person" onPress={() => router.push("/family/new")} />
        </Empty>
      ) : (
        <View>
          {bands.elders.length ? <Band label="Elders">{bands.elders.map((m) => <Node key={m.id} m={m} onPress={() => router.push(`/family/${m.id}`)} />)}</Band> : null}
          <Band label="You">
            <Node m={self} highlight onPress={() => router.push("/(tabs)/settings")} />
            {bands.peers.map((m) => <Node key={m.id} m={m} onPress={() => router.push(`/family/${m.id}`)} />)}
          </Band>
          {bands.desc.length ? (
            <View>
              <Muted style={{ fontFamily: font.semi, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: c.clay, marginBottom: 8 }}>Next generations</Muted>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: "row", gap: 10 }}>{bands.desc.map((m) => <Node key={m.id} m={m} onPress={() => router.push(`/family/${m.id}`)} />)}</View>
              </ScrollView>
            </View>
          ) : null}
        </View>
      )}
    </Screen>
  );
}
