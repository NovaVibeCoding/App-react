import { View, ViewStyle } from "react-native";
import { Title, Text } from "./Text";

type SectionProps = {
  title?: string;
  subtitle?: string;
  children: any;
  style?: ViewStyle | ViewStyle[];
};

export function Section({ title, subtitle, children, style }: SectionProps) {
  return (
    <View style={[{ gap: 10 }, style]}>
      {title ? <Title>{title}</Title> : null}
      {subtitle ? <Text dim>{subtitle}</Text> : null}
      <View style={{ gap: 10 }}>{children}</View>
    </View>
  );
}