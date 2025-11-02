import { Text as RNText, TextStyle } from "react-native";
import { theme } from "../theme";

type TextProps = {
  children: any;
  dim?: boolean;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
};

export function Text({ children, dim = false, style, numberOfLines }: TextProps) {
  return (
    <RNText
      numberOfLines={numberOfLines}
      style={[
        {
          color: dim ? theme.colors.text.secondary : theme.colors.text.primary,
          fontSize: 16,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}

export function Title({ children, style }: { children: any; style?: TextStyle | TextStyle[] }) {
  return (
    <RNText
      style={[
        {
          color: theme.colors.text.primary,
          fontSize: 20,
          fontWeight: "700" as const,
        },
        style,
      ]}
    >
      {children}
    </RNText>
  );
}