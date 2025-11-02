import React, { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme";
import Svg, { Path, Defs, LinearGradient, Stop } from "react-native-svg";

type DataPoint = {
  date: Date;
  value: number;
};

type Props = {
  data: DataPoint[];
};

export default function SimpleLineGraph({ data }: Props) {
  const { pathData } = useMemo(() => {
    if (data.length === 0) {
      return { pathData: "" };
    }

    const values = data.map(d => d.value);
    const max = Math.max(...values, 20);
    const min = Math.min(...values, 0);
    const range = max - min || 1;

    const width = 280;
    const height = 110;
    const padding = 10;

    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;

    const pts = data.map((point, index) => {
      const x = padding + (index / (data.length - 1 || 1)) * chartWidth;
      const y = padding + chartHeight - ((point.value - min) / range) * chartHeight;
      return { x, y, value: point.value };
    });

    let path = "";
    if (pts.length > 0) {
      path = `M ${pts[0].x},${pts[0].y}`;
      
      for (let i = 1; i < pts.length; i++) {
        const prev = pts[i - 1];
        const curr = pts[i];
        const cp1x = prev.x + (curr.x - prev.x) * 0.5;
        const cp1y = prev.y;
        const cp2x = curr.x - (curr.x - prev.x) * 0.5;
        const cp2y = curr.y;
        path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${curr.x},${curr.y}`;
      }
      
      path += ` L ${pts[pts.length - 1].x},${height - padding} L ${pts[0].x},${height - padding} Z`;
    }

    return {
      pathData: path,
    };
  }, [data]);

  if (data.length === 0) {
    return null;
  }

  return (
    <View style={styles.container}>
      <Svg width="100%" height="100%" viewBox="0 0 280 110">
        <Defs>
          <LinearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={theme.colors.brand.primary} stopOpacity="0.3" />
            <Stop offset="100%" stopColor={theme.colors.brand.primary} stopOpacity="0.05" />
          </LinearGradient>
        </Defs>
        <Path
          d={pathData}
          fill="url(#gradient)"
          stroke={theme.colors.brand.primary}
          strokeWidth="2"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: "100%",
  },
});
