import { View, StyleSheet, Pressable } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import { MapPin, User } from "lucide-react-native";
import type { Lesson } from "../services/pronote.types";

type LessonCardProps = {
  lesson: Lesson;
  onPress?: () => void;
};

export default function LessonCard({ lesson, onPress }: LessonCardProps) {
  const bgColor = getSubjectColor(lesson.subjectLabel);
  const duration = calculateDuration(lesson.start, lesson.end);

  const content = (
    <View style={[styles.card, { backgroundColor: bgColor }]}>
      <View style={styles.leftBar} />
      
      <View style={styles.content}>
        <Text style={styles.subjectName} numberOfLines={1}>
          {lesson.subjectLabel}
        </Text>
        
        <View style={styles.detailsRow}>
          {lesson.room ? (
            <View style={styles.detailItem}>
              <MapPin size={14} color="rgba(255, 255, 255, 0.7)" />
              <Text style={styles.detailText}>{lesson.room}</Text>
            </View>
          ) : null}
          
          <View style={styles.detailItem}>
            <User size={14} color="rgba(255, 255, 255, 0.7)" />
            <Text style={styles.detailText} numberOfLines={1}>
              {extractTeacherName(lesson.subjectLabel)}
            </Text>
          </View>
        </View>
        
        {lesson.content?.title ? (
          <Text style={styles.contentTitle} numberOfLines={2}>
            {lesson.content.title}
          </Text>
        ) : null}
        
        <Text style={styles.duration}>{duration}</Text>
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
  if (lower.includes("intervention")) return theme.colors.subjects.intervention;
  return theme.colors.subjects.intervention;
}

function extractTeacherName(label: string): string {
  const parts = label.split(" - ");
  return parts[parts.length - 1] || "Prof.";
}

function calculateDuration(start: string, end: string): string {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const minutes = (eh * 60 + em) - (sh * 60 + sm);
  
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins} mins` : `${hours} heure${hours > 1 ? "s" : ""}`;
  }
  return `${minutes} mins`;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    gap: 12,
    minHeight: 100,
  },
  leftBar: {
    width: 4,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 2,
  },
  content: {
    flex: 1,
    gap: 6,
  },
  subjectName: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: "#ffffff",
  },
  detailsRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.7)",
  },
  contentTitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.8)",
    fontStyle: "italic" as const,
  },
  duration: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "rgba(255, 255, 255, 0.9)",
  },
});
