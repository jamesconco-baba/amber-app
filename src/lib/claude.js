import { supabase } from "./supabase";

// Calls the Supabase Edge Function `assistant`, which holds the Anthropic key
// server-side (never shipped in the app). Mirrors Tend's `coach` proxy pattern.
// mode: "chat" (grounded Q&A) | "compose" (weave longer reflective prose)
export async function askAssistant(messages, corpus, mode = "chat") {
  const { data, error } = await supabase.functions.invoke("assistant", {
    body: { messages, corpus, mode },
  });
  if (error) throw error;
  return data?.reply ?? "";
}

// Convenience for the memoir / theme-reflection features.
export async function compose(instruction, corpus) {
  return askAssistant([{ role: "user", content: instruction }], corpus, "compose");
}
