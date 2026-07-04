import { useState } from "react";
import { View, Pressable, Alert, Linking } from "react-native";
import { useRouter, Link } from "expo-router";
import { supabase } from "../../src/lib/supabase";
import { Screen, H1, Body, Muted, Field, Input, Button } from "../../src/components/ui";
import { Logo } from "../../src/components/Brand";
import { colors as c, font } from "../../src/lib/theme";

export default function SignUp() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  const submit = async () => {
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    setBusy(false);
    if (error) return Alert.alert("Couldn't create account", error.message);
    if (data.session) router.replace("/onboarding");
    else setCheckEmail(true);
  };

  if (checkEmail) {
    return (
      <Screen>
        <View style={{ marginTop: 24, marginBottom: 28 }}><Logo tagline /></View>
        <H1>Check your email</H1>
        <Body style={{ marginTop: 10 }}>
          We sent a confirmation link to {email}. Open it, then come back and sign in.
        </Body>
        <View style={{ marginTop: 24 }}>
          <Button title="Back to sign in" variant="outline" onPress={() => router.replace("/(auth)/sign-in")} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ marginTop: 24, marginBottom: 28 }}><Logo tagline /></View>
      <H1>Start preserving</H1>
      <Muted style={{ marginTop: 6, marginBottom: 24 }}>Create your account. It takes a moment.</Muted>

      <Field label="Email">
        <Input value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
      </Field>
      <Field label="Password" hint="At least 6 characters.">
        <Input value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
      </Field>

      <Pressable onPress={() => setConsent(!consent)} style={{ flexDirection: "row", alignItems: "flex-start", gap: 10, marginBottom: 18 }}>
        <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: consent ? c.amber : c.line, backgroundColor: consent ? c.amber : "transparent", alignItems: "center", justifyContent: "center", marginTop: 1 }}>
          {consent ? <Body style={{ color: c.parchment, fontSize: 13 }}>✓</Body> : null}
        </View>
        <Muted style={{ flex: 1 }}>
          I agree that Amber may collect and securely store my personal data to provide the service,
          and I accept the Terms of Service and Privacy Policy.
        </Muted>
      </Pressable>

      <Button title="Create account" onPress={submit} loading={busy} disabled={!email.trim() || password.length < 6 || !consent} />
      <View style={{ alignItems: "center", marginTop: 28, flexDirection: "row", justifyContent: "center" }}>
        <Muted>Already have an account? </Muted>
        <Link href="/(auth)/sign-in" style={{ fontFamily: font.semi, fontSize: 13.5, color: c.clay }}>Sign in</Link>
      </View>
    </Screen>
  );
}
