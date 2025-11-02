import { Pressable, ActivityIndicator, View, ViewStyle, StyleSheet } from "react-native";
import { Text } from "./Text";
import { theme } from "../theme";

type ButtonProps = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  variant?: "primary" | "ghost" | "danger";
  style?: ViewStyle | ViewStyle[];
};

export function Button({
  title,
  onPress,
  loading,
  variant = "primary",
  style,
}: ButtonProps) {
  const bg =
    variant === "danger"
      ? theme.colors.danger
      : variant === "ghost"
      ? "transparent"
      : theme.colors.brand.primary;

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor:
            pressed && variant !== "ghost" 
              ? variant === "danger" 
                ? "#dc2626" 
                : theme.colors.brand.primaryAlt
              : bg,
          borderColor: variant === "ghost" ? theme.colors.border : "transparent",
          opacity: loading ? 0.7 : pressed ? 0.9 : 1,
        },
        style,
      ]}
    >
      <View style={styles.buttonContent}>
        {loading ? (
          <ActivityIndicator 
            color={variant === "ghost" ? theme.colors.text.primary : "#000"} 
            size="small"
          />
        ) : null}
        <Text style={[
          styles.buttonText,
          { color: variant === "ghost" ? theme.colors.text.primary : "#000" }
        ]}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderWidth: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  buttonContent: {
    flexDirection: "row" as const,
    gap: 8,
    alignItems: "center" as const,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    letterSpacing: -0.3,
  },
});
