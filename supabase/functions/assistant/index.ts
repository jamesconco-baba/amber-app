// Amber — Legacy Assistant Edge Function
// Holds the Anthropic API key server-side (never shipped in the app), verifies
// the caller's Supabase JWT, and works only from the memories the user has
// consented to share (passed in as `corpus`). Mirrors Tend's `coach` proxy.
//
// Deploy:  supabase functions deploy assistant
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const CHAT_SYSTEM = `You are the Legacy Assistant inside Amber, a digital legacy app.
You speak warmly, gently, and briefly. You answer ONLY using the person's preserved
memories provided below. If the answer isn't in them, say so kindly and invite them to
preserve more. Never invent memories, quotes, or facts. This is remembrance, not advice.`;

const COMPOSE_SYSTEM = `You are a gentle memoirist inside Amber, a digital legacy app.
Working ONLY from the preserved memories provided below, weave warm, first-person prose in
the person's own spirit. Do not invent events, names, or facts beyond what the memories
contain. Keep it heartfelt and unhurried. If there is little to work with, write briefly and
honestly rather than embellishing.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const { messages = [], corpus = "", mode = "chat" } = await req.json();
    const key = Deno.env.get("ANTHROPIC_API_KEY");
    if (!key) return json({ error: "Assistant not configured" }, 500);

    const compose = mode === "compose";
    const base = compose ? COMPOSE_SYSTEM : CHAT_SYSTEM;
    const sys = `${base}\n\n--- The person's memories ---\n${corpus || "(none preserved yet)"}`;
    const trimmed = (messages as { role: string; content: string }[])
      .slice(-12)
      .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: String(m.content).slice(0, 4000) }));

    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: "claude-sonnet-5",
        max_tokens: compose ? 1500 : 700,
        system: sys,
        messages: trimmed,
      }),
    });
    const data = await res.json();
    const reply = Array.isArray(data?.content)
      ? data.content.filter((b: { type: string }) => b.type === "text").map((b: { text: string }) => b.text).join("\n")
      : "";
    return json({ reply });
  } catch (e) {
    return json({ error: String(e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "content-type": "application/json" } });
}
