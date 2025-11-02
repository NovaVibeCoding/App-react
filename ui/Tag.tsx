import { View } from "react-native";
import { Text } from "./Text";
import { theme } from "../theme";

type TagProps = {
  children: any;
  tone?: "default" | "danger" | "success";
};

export function Tag({ children, tone = "default" }: TagProps) {
  const bg =
    tone === "danger"
      ? "#3b0f12"
      : tone === "success"
      ? "#0f2e27"
      : "#0f1524";
  const color =
    tone === "danger"
      ? theme.colors.danger
      : tone === "success"
      ? theme.colors.success
      : theme.colors.text.secondary;

  return (
    <View
      style={{
        backgroundColor: bg,
        borderRadius: 999,
        paddingVertical: 3,
        paddingHorizontal: 10,
        alignSelf: "flex-start",
      }}
    >
      <Text style={{ color, fontSize: 12 }}>{children}</Text>
    </View>
  );
}