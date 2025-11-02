import { View } from "react-native";
import { Text } from "../ui/Text";

type ListItemProps = {
  primary: string;
  secondary?: string;
  meta?: string;
};

export default function ListItem({ primary, secondary, meta }: ListItemProps) {
  return (
    <View
      style={{
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#1f2937",
      }}
    >
      <Text style={{ fontWeight: "600" as const }}>{primary}</Text>
      {secondary ? <Text dim>{secondary}</Text> : null}
      {meta ? <Text dim style={{ fontSize: 12 }}>{meta}</Text> : null}
    </View>
  );
}
