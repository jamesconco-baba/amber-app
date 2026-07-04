import React from "react";
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors as c, font, radius } from "../lib/theme";

export function Screen({ children, scroll = true, style }) {
  const inner = (
    <View style={[{ paddingHorizontal: 20, paddingBottom: 32, paddingTop: 8 }, style]}>{children}</View>
  );
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.parchment }} edges={["top"]}>
      {scroll ? (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

export function H1({ children, style }) {
  return <Text style={[{ fontFamily: font.displaySemi, fontSize: 30, color: c.ink }, style]}>{children}</Text>;
}
export function H2({ children, style }) {
  return <Text style={[{ fontFamily: font.display, fontSize: 20, color: c.ink }, style]}>{children}</Text>;
}
export function Body({ children, style, numberOfLines }) {
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: font.body, fontSize: 15, lineHeight: 23, color: c.ink }, style]}>
      {children}
    </Text>
  );
}
export function Muted({ children, style, numberOfLines }) {
  return (
    <Text numberOfLines={numberOfLines} style={[{ fontFamily: font.body, fontSize: 13.5, color: c.sage }, style]}>
      {children}
    </Text>
  );
}
export function Eyebrow({ children }) {
  return (
    <Text style={{ fontFamily: font.semi, fontSize: 11, letterSpacing: 1.6, color: c.clay, textTransform: "uppercase" }}>
      {children}
    </Text>
  );
}

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Button({ title, onPress, variant = "primary", disabled, loading, style }) {
  const isPrimary = variant === "primary";
  const isOutline = variant === "outline";
  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        s.btn,
        isPrimary && { backgroundColor: c.ink },
        isOutline && { borderWidth: 1, borderColor: c.line, backgroundColor: "transparent" },
        variant === "ghost" && { backgroundColor: "transparent" },
        (disabled || loading) && { opacity: 0.45 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? c.parchment : c.ink} />
      ) : (
        <Text
          style={{
            fontFamily: font.semi,
            fontSize: 15,
            color: isPrimary ? c.parchment : variant === "danger" ? c.clay : c.ink,
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

export function Field({ label, hint, children }) {
  return (
    <View style={{ marginBottom: 16 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      {children}
      {hint ? <Muted style={{ marginTop: 5 }}>{hint}</Muted> : null}
    </View>
  );
}

export function Input(props) {
  return (
    <TextInput
      placeholderTextColor={c.sage}
      style={[s.input, props.multiline && { minHeight: 96, textAlignVertical: "top", paddingTop: 12 }, props.style]}
      {...props}
    />
  );
}

export function Pill({ label, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[s.pill, active ? { backgroundColor: c.ink, borderColor: c.ink } : { borderColor: c.line }]}
    >
      <Text style={{ fontFamily: font.medium, fontSize: 13.5, color: active ? c.parchment : c.sage }}>{label}</Text>
    </Pressable>
  );
}

export function Divider({ style }) {
  return <View style={[{ height: 1, backgroundColor: c.line, marginVertical: 16 }, style]} />;
}

export function Empty({ title, body, children }) {
  return (
    <View style={s.empty}>
      <H2 style={{ textAlign: "center" }}>{title}</H2>
      <Muted style={{ textAlign: "center", marginTop: 6, marginBottom: children ? 16 : 0 }}>{body}</Muted>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: c.card, borderRadius: radius.lg, borderWidth: 1, borderColor: "rgba(32,48,46,0.06)", padding: 18 },
  btn: { borderRadius: radius.pill, paddingVertical: 13, paddingHorizontal: 22, alignItems: "center", justifyContent: "center", flexDirection: "row" },
  label: { fontFamily: font.medium, fontSize: 13.5, color: c.ink, marginBottom: 6, opacity: 0.85 },
  input: {
    fontFamily: font.body, fontSize: 15, color: c.ink, backgroundColor: "rgba(244,239,230,0.6)",
    borderWidth: 1, borderColor: c.line, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12,
  },
  pill: { borderWidth: 1, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8, marginRight: 8, marginBottom: 8 },
  empty: { borderWidth: 1, borderStyle: "dashed", borderColor: c.line, borderRadius: radius.lg, backgroundColor: "rgba(244,239,230,0.4)", paddingVertical: 40, paddingHorizontal: 24, alignItems: "center" },
});
