import { useState, useRef } from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import { useStore } from "../../src/store/useStore";
import { askAssistant } from "../../src/lib/claude";
import { Screen, H1, Body, Muted, Card, Input, Button } from "../../src/components/ui";
import { colors as c, font } from "../../src/lib/theme";

function buildCorpus(content) {
  return content
    .filter((x) => x.aiConsent !== false)
    .map((x) => {
      const parts = [x.title];
      if (x.note) parts.push(x.note);
      if (x.transcript) parts.push(x.transcript);
      return `• ${parts.join(" — ")}`;
    })
    .join("\n")
    .slice(0, 6000);
}

export default function Assistant() {
  const data = useStore((s) => s.data);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef(null);

  const send = async () => {
    const text = input.trim();
    if (!text) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const reply = await askAssistant(next, buildCorpus(data.content));
      setMessages((m) => [...m, { role: "assistant", content: reply || "…" }]);
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "I couldn't reach the assistant just now. Please try again." }]);
    } finally {
      setBusy(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, paddingBottom: 8 }}>
        <H1 style={{ marginTop: 12 }}>Legacy Assistant</H1>
        <Muted style={{ marginTop: 6, marginBottom: 14 }}>
          Ask questions grounded only in the memories you&apos;ve allowed. Answers can be imperfect.
        </Muted>

        <ScrollView ref={scrollRef} style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
          {messages.length === 0 ? (
            <Card>
              <Body style={{ fontFamily: font.display, fontSize: 17 }}>A gentle way to remember.</Body>
              <Muted style={{ marginTop: 6 }}>
                Try: &ldquo;What advice did I leave about patience?&rdquo; or &ldquo;Summarise my favourite memories.&rdquo;
              </Muted>
            </Card>
          ) : (
            <View style={{ gap: 10 }}>
              {messages.map((m, i) => (
                <View
                  key={i}
                  style={{
                    alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                    maxWidth: "86%",
                    backgroundColor: m.role === "user" ? c.ink : c.card,
                    borderWidth: m.role === "user" ? 0 : 1,
                    borderColor: c.line,
                    borderRadius: 18,
                    padding: 13,
                  }}
                >
                  <Body style={{ color: m.role === "user" ? c.parchment : c.ink }}>{m.content}</Body>
                </View>
              ))}
              {busy ? <ActivityIndicator color={c.sage} style={{ marginTop: 8 }} /> : null}
            </View>
          )}
        </ScrollView>

        <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-end", paddingTop: 10 }}>
          <Input value={input} onChangeText={setInput} placeholder="Ask something…" style={{ flex: 1 }} multiline />
          <Button title="Send" onPress={send} disabled={busy || !input.trim()} style={{ paddingVertical: 12 }} />
        </View>
      </View>
    </Screen>
  );
}
