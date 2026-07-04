import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { colors as c, font } from "../lib/theme";
import { initials } from "../lib/media";

export function Avatar({ url, name, size = 44 }) {
  if (url) {
    return <Image source={{ uri: url }} style={{ width: size, height: size, borderRadius: size / 2 }} />;
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.amberWash, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ fontFamily: font.display, fontSize: size * 0.38, color: c.clay }}>{initials(name)}</Text>
    </View>
  );
}

export function AvatarPicker({ url, preview, name, size = 84, onPick }) {
  const shown = preview || url;
  const choose = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled && res.assets?.[0]?.uri) onPick(res.assets[0].uri);
  };
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
      <Avatar url={shown} name={name} size={size} />
      <Pressable
        onPress={choose}
        style={{ borderWidth: 1, borderColor: c.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}
      >
        <Text style={{ fontFamily: font.medium, fontSize: 13.5, color: c.ink }}>
          {shown ? "Change photo" : "Add a photo"}
        </Text>
      </Pressable>
    </View>
  );
}
