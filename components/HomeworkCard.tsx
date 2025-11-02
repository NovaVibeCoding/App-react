import { View, StyleSheet, Pressable } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import { Calendar, CircleDashed } from "lucide-react-native";
import type { Homework } from "../services/pronote.types";

type HomeworkCardProps = {
  homework: Homework;
  onPress?: () => void;
};

export default function HomeworkCard({ homework, onPress }: HomeworkCardProps) {
  const bgColor = getSubjectColor(homework.subjectLabel);
  const daysUntil = homework.due ? calculateDaysUntil(homework.due) : null;

  const content = (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.emoji}>📝</Text>
        </View>
        <Text style={styles.subjectName}>{homework.subjectLabel}</Text>
        {homework.due ? (
          <Text style={styles.date}>{formatDate(homework.due)}</Text>
        ) : null}
      </View>

      <Text style={styles.description} numberOfLines={3}>
        {homework.title || homework.description || "(sans titre)"}
      </Text>

      <View style={styles.footer}>
        <View style={styles.statusButton}>
          <CircleDashed size={16} color="rgba(255, 255, 255, 0.8)" />
          <Text style={styles.statusText}>À faire</Text>
        </View>
        
        {daysUntil !== null ? (
          <View style={styles.dueButton}>
            <Calendar size={16} color="rgba(255, 255, 255, 0.8)" />
            <Text style={styles.dueText}>dans {daysUntil} jours</Text>
          </View>
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}>
        <>{content}</>
      </Pressable>
    );
  }

  return <>{content}</>;
}

function getSubjectColor(subject: string): string {
  const lower = subject.toLowerCase();
  if (lower.includes("physique") || lower.includes("chimie")) return theme.colors.subjects.physics;
  if (lower.includes("math")) return theme.colors.subjects.math;
  if (lower.includes("anglais") || lower.includes("english")) return theme.colors.subjects.english;
  if (lower.includes("histoire") || lower.includes("geo")) return theme.colors.subjects.history;
  if (lower.includes("sport") || lower.includes("eps")) return theme.colors.subjects.sport;
  if (lower.includes("philo")) return theme.colors.subjects.philosophy;
  return theme.colors.subjects.intervention;
}

function formatDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).replace(".", "");
}

function calculateDaysUntil(date: string): number {
  const due = new Date(date);
  const now = new Date();
  const diff = due.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: {
    fontSize: 16,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: "700" as const,
    color: "#ffffff",
    flex: 1,
  },
  date: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
  description: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  statusButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  statusText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "600" as const,
  },
  dueButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
  },
  dueText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.9)",
    fontWeight: "600" as const,
  },
});