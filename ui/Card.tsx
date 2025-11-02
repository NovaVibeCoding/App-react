import { View, ViewStyle } from "react-native";
import { theme } from "../theme";

type CardProps = {
  children: any;
  style?: ViewStyle | ViewStyle[];
};

export function Card({ children, style }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.card.light,
          borderRadius: theme.radius.lg,
          padding: 16,
          borderWidth: 1,
          borderColor: theme.colors.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
