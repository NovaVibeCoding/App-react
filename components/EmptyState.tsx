import { View } from "react-native";
import { Text } from "../ui/Text";
import { Card } from "../ui/Card";

type EmptyStateProps = {
  title: string;
  subtitle?: string;
};

export default function EmptyState({ title, subtitle }: EmptyStateProps) {
  return (
    <Card>
      <View style={{ gap: 6 }}>
        <Text style={{ fontWeight: "700" as const }}>{title}</Text>
        {subtitle ? <Text dim>{subtitle}</Text> : null}
      </View>
    </Card>
  );
}