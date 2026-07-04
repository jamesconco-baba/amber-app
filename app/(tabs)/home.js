import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { useStore } from "../../src/store/useStore";
import { Screen, H1, H2, Body, Muted, Eyebrow, Card, Button } from "../../src/components/ui";
import { colors as c, font } from "../../src/lib/theme";
import { formatDate, TYPE_GLYPH } from "../../src/lib/media";

function Stat({ n, label }) {
  return (
    <View style={{ flex: 1 }}>
      <Body style={{ fontFamily: font.displaySemi, fontSize: 26, color: c.ink }}>{n}</Body>
      <Muted>{label}</Muted>
    </View>
  );
}

export default function Home() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const first = (data.profile?.name || "there").split(" ")[0];
  const upcoming = data.messages.filter((m) => m.status !== "delivered").slice(0, 3);

  return (
    <Screen>
      <View style={{ marginTop: 12, marginBottom: 20 }}>
        <Eyebrow>Welcome back</Eyebrow>
        <H1 style={{ marginTop: 4 }}>Hello, {first}.</H1>
        <Muted style={{ marginTop: 6 }}>A quiet place to leave something lasting.</Muted>
      </View>

      <Card style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: "row", gap: 16 }}>
          <Stat n={data.content.length} label="Memories" />
          <Stat n={data.beneficiaries.length} label="In your circle" />
          <Stat n={data.messages.length} label="Scheduled" />
        </View>
      </Card>

      <View style={{ gap: 12, marginBottom: 24 }}>
        <Button title="＋  Preserve a memory" onPress={() => router.push("/add")} />
        <Button title="✉  Schedule a message" variant="outline" onPress={() => router.push("/messenger")} />
      </View>

      <H2 style={{ marginBottom: 12 }}>On the horizon</H2>
      {upcoming.length === 0 ? (
        <Card>
          <Muted>
            Nothing scheduled yet. When you&apos;re ready, tie a message to a birthday, a
            milestone, or a date years from now.
          </Muted>
        </Card>
      ) : (
        <View style={{ gap: 10 }}>
          {upcoming.map((m) => {
            const to = data.beneficiaries.find((b) => b.id === m.beneficiaryId);
            return (
              <Card key={m.id}>
                <Body style={{ fontFamily: font.semi }}>{m.title}</Body>
                <Muted style={{ marginTop: 3 }}>
                  {to ? `For ${to.name} · ` : ""}
                  {m.trigger === "date" && m.releaseDate ? `Releases ${formatDate(m.releaseDate)}` : m.milestone ? `At: ${m.milestone}` : "When you choose"}
                </Muted>
              </Card>
            );
          })}
        </View>
      )}

      <H2 style={{ marginTop: 24, marginBottom: 12 }}>Explore</H2>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
        {[
          { label: "Timeline", sub: "By year", href: "/timeline", glyph: "❘" },
          { label: "Themes", sub: "By thread", href: "/memories", glyph: "❋" },
          { label: "Memoir", sub: "Weave a chapter", href: "/books", glyph: "✦" },
          { label: "Family tree", sub: "Your generations", href: "/family", glyph: "❍" },
          { label: "Legacy plan", sub: "Executors & release", href: "/legacy-plan", glyph: "❧" },
          { label: "Need a spark?", sub: "Guided prompts", href: "/prompts", glyph: "✎" },
        ].map((e) => (
          <Pressable key={e.href} onPress={() => router.push(e.href)} style={{ width: "48.5%", marginBottom: 12 }}>
            <Card style={{ padding: 14 }}>
              <Body style={{ fontSize: 22, color: c.clay }}>{e.glyph}</Body>
              <Body style={{ fontFamily: font.display, fontSize: 15.5, marginTop: 8 }}>{e.label}</Body>
              <Muted style={{ fontSize: 12, marginTop: 1 }}>{e.sub}</Muted>
            </Card>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={() => router.push("/vault")} style={{ marginTop: 8, alignItems: "center" }}>
        <Muted style={{ color: c.clay, fontFamily: font.medium }}>View your vault →</Muted>
      </Pressable>
    </Screen>
  );
}
