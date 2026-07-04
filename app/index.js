import { Redirect } from "expo-router";
import { useStore } from "../src/store/useStore";
import { isConfigured } from "../src/lib/supabase";
import { Screen, H1, Body } from "../src/components/ui";

export default function Index() {
  const session = useStore((s) => s.session);
  const data = useStore((s) => s.data);

  if (!isConfigured()) {
    return (
      <Screen>
        <H1 style={{ marginTop: 40 }}>Almost there</H1>
        <Body style={{ marginTop: 10 }}>
          Add your Supabase URL and anon key to app.json (extra.supabaseUrl / extra.supabaseAnonKey),
          then reload.
        </Body>
      </Screen>
    );
  }
  if (!session) return <Redirect href="/(auth)/sign-in" />;
  if (!data.onboarded) return <Redirect href="/onboarding" />;
  return <Redirect href="/home" />;
}
