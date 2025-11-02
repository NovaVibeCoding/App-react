import { View, StyleSheet, Pressable } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import type { Grade } from "../services/pronote.types";

type GradeCardProps = {
  grade: Grade;
  variant?: "compact" | "full";
  color?: string;
  onPress?: () => void;
};

export default function GradeCard({ grade, variant = "full", color, onPress }: GradeCardProps) {
  const bgColor = color || getSubjectColor(grade.subjectLabel);
  
  const content = (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.header}>
        <Text style={styles.subjectName} numberOfLines={1}>
          {grade.subjectLabel}
        </Text>
        {grade.date ? (
          <Text style={styles.date}>{formatDate(grade.date)}</Text>
        ) : null}
      </View>
      
      {grade.comment ? (
        <Text style={styles.title} numberOfLines={2}>
          {grade.comment}
        </Text>
      ) : null}
      
      <View style={styles.gradeContainer}>
        <Text style={styles.gradeValue}>
          {grade.value ?? "—"}
        </Text>
        <Text style={styles.gradeOutOf}>
          {" / " + (grade.outOf ?? "20")}
        </Text>
      </View>
      
      {grade.coefficient && variant === "full" ? (
        <Text style={styles.coefficient}>
          coef {grade.coefficient}
        </Text>
      ) : null}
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
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }).replace(".", "");
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    minWidth: 180,
    gap: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  subjectName: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "rgba(255, 255, 255, 0.9)",
    flex: 1,
  },
  date: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
  title: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#ffffff",
  },
  gradeContainer: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  gradeValue: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: "#ffffff",
  },
  gradeOutOf: {
    fontSize: 18,
    fontWeight: "400" as const,
    color: "rgba(255, 255, 255, 0.8)",
  },
  coefficient: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
});


