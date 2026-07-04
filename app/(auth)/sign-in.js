import { useState } from "react";
import { View, Alert } from "react-native";
import { useRouter, Link } from "expo-router";
import { supabase } from "../../src/lib/supabase";
import { Screen, H1, Body, Muted, Field, Input, Button } from "../../src/components/ui";
import { Logo } from "../../src/components/Brand";
import { colors as c, font } from "../../src/lib/theme";

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) Alert.alert("Couldn't sign in", error.message);
    else router.replace("/");
  };

  const forgot = async () => {
    if (!email.trim()) return Alert.alert("Enter your email", "Type your email above, then tap Forgot password.");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
    Alert.alert(error ? "Something went wrong" : "Check your email", error ? error.message : "If an account exists, a reset link is on its way.");
  };

  return (
    <Screen>
      <View style={{ marginTop: 24, marginBottom: 28 }}>
        <Logo tagline />
      </View>
      <H1>Welcome back</H1>
      <Muted style={{ marginTop: 6, marginBottom: 24 }}>Sign in to your vault.</Muted>

      <Field label="Email">
        <Input value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
      </Field>
      <Field label="Password">
        <Input value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
      </Field>
      <Button title="Sign in" onPress={submit} loading={busy} disabled={!email.trim() || !password} />
      <View style={{ alignItems: "center", marginTop: 14 }}>
        <Muted onPress={forgot} style={{ color: c.clay }}>Forgot password?</Muted>
      </View>
      <View style={{ alignItems: "center", marginTop: 28, flexDirection: "row", justifyContent: "center" }}>
        <Muted>New here? </Muted>
        <Link href="/(auth)/sign-up" style={{ fontFamily: font.semi, fontSize: 13.5, color: c.clay }}>Create an account</Link>
      </View>
    </Screen>
  );
}
