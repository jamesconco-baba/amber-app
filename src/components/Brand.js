import React from "react";
import { View, Text } from "react-native";
import Svg, { Circle, Rect } from "react-native-svg";
import { colors as c, font } from "../lib/theme";

export function Mark({ size = 34 }) {
  const bars = [0.4, 0.85, 0.55, 1.0, 0.6];
  const bw = size * 0.09;
  const gap = size * 0.066;
  const total = bars.length * bw + (bars.length - 1) * gap;
  let x = size / 2 - total / 2;
  const maxh = size * 0.5;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={c.amber} />
      {bars.map((h, i) => {
        const bh = h * maxh;
        const rx = <Rect key={i} x={x} y={size / 2 - bh / 2} width={bw} height={bh} rx={bw / 2} fill={c.ink} />;
        x += bw + gap;
        return rx;
      })}
    </Svg>
  );
}

export function Logo({ tagline = false, size = 34 }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <Mark size={size} />
      <View style={{ marginLeft: 10 }}>
        <Text style={{ fontFamily: font.displaySemi, fontSize: size * 0.56, color: c.ink }}>Amber</Text>
        {tagline ? (
          <Text style={{ fontFamily: font.medium, fontSize: 10, letterSpacing: 1.4, color: c.sage, textTransform: "uppercase", marginTop: 2 }}>
            Voice beyond time
          </Text>
        ) : null}
      </View>
    </View>
  );
}
