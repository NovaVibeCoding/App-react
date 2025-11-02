import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo, useState } from "react";
import { usePronoteStore } from "../../stores/pronote.store";
import { Text } from "../../ui/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../theme";
import { ChevronDown, ChevronUp, PlayCircle } from "lucide-react-native";
import EmptyState from "../../components/EmptyState";
import type { Lesson } from "../../services/pronote.types";
import QuizModal from "../../components/QuizModal";
import { generateQuizToutes } from "../../services/gemini.api";
import type { QuizResponse } from "../../services/gemini.types";

export default function Lessons() {
  const insets = useSafeAreaInsets();
  const { data } = usePronoteStore();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [selectedSubject, setSelectedSubject] = useState<string>("Tous");
  const [quizModalVisible, setQuizModalVisible] = useState<boolean>(false);
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);

  const allLessons = useMemo(() => {
    const lessons = [...(data?.lessons.lessons ?? [])];
    return lessons
      .sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        if (dateCompare !== 0) return dateCompare;
        return b.start.localeCompare(a.start);
      });
  }, [data]);

  const subjects = useMemo(() => {
    const subjectSet = new Set<string>();
    allLessons.forEach(lesson => {
      subjectSet.add(lesson.subjectLabel);
    });
    return ["Tous", ...Array.from(subjectSet).sort()];
  }, [allLessons]);

  const filteredLessons = useMemo(() => {
    if (selectedSubject === "Tous") return allLessons;
    return allLessons.filter(lesson => lesson.subjectLabel === selectedSubject);
  }, [allLessons, selectedSubject]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, Lesson[]> = {};
    filteredLessons.forEach(lesson => {
      if (!groups[lesson.date]) {
        groups[lesson.date] = [];
      }
      groups[lesson.date].push(lesson);
    });
    return Object.entries(groups).map(([date, lessons]) => ({
      date,
      lessons: lessons.sort((a, b) => b.start.localeCompare(a.start))
    }));
  }, [filteredLessons]);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  async function handleQuizToutes() {
    console.log("[Lessons] Quiz clicked");
    setQuizModalVisible(true);
    setQuizLoading(true);
    setQuizError(null);
    setQuiz(null);
    
    try {
      const allLessons = data?.lessons.lessons ?? [];
      
      if (allLessons.length === 0) {
        throw new Error("Aucun cours disponible pour générer le quiz");
      }
      
      const quizData = await generateQuizToutes(allLessons);
      setQuiz(quizData);
    } catch (error: any) {
      console.error("[Lessons] Quiz generation error:", error);
      setQuizError(error?.message || "Erreur lors de la génération du quiz");
    } finally {
      setQuizLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Cours</Text>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.subjectsScroll}
      >
        {subjects.map((subject) => (
          <Pressable
            key={subject}
            onPress={() => setSelectedSubject(subject)}
            style={[
              styles.subjectTab,
              selectedSubject === subject && styles.subjectTabActive
            ]}
          >
            <Text style={[
              styles.subjectTabText,
              selectedSubject === subject && styles.subjectTabTextActive
            ]}>
              {subject}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {selectedSubject === "Tous" && (
        <Pressable style={styles.quizButton} onPress={handleQuizToutes}>
          <PlayCircle size={24} color="#ffffff" />
          <Text style={styles.quizText}>Quiz</Text>
        </Pressable>
      )}

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {groupedByDate.length === 0 ? (
          <EmptyState 
            title="Aucun cours" 
            subtitle="Connectez-vous pour voir vos cours"
          />
        ) : (
          groupedByDate.map((group) => (
            <View key={group.date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{formatDateHeader(group.date)}</Text>
              <View style={styles.dateGroupLessons}>
                {group.lessons.map((lesson, idx) => {
                  const lessonId = `${lesson.date}-${lesson.start}-${lesson.subjectId}-${idx}`;
                  const isExpanded = expandedIds.has(lessonId);
                  const hasContent = lesson.content?.title || lesson.content?.description;
                  const borderColor = getSubjectColor(lesson.subjectLabel);

                  return (
                    <Pressable
                      key={lessonId}
                      onPress={() => hasContent && toggleExpand(lessonId)}
                      style={({ pressed }) => [
                        styles.lessonCard,
                        { borderLeftColor: borderColor },
                        pressed && styles.lessonCardPressed
                      ]}
                    >
                      <View style={styles.lessonHeader}>
                        <View style={styles.lessonTopRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.lessonSubject} numberOfLines={1}>
                              {lesson.subjectLabel}
                            </Text>
                            {lesson.content?.title && (
                              <Text style={styles.lessonTitle} numberOfLines={1}>
                                {lesson.content.title}
                              </Text>
                            )}
                          </View>
                          
                          {lesson.canceled && (
                            <View style={styles.canceledBadge}>
                              <Text style={styles.canceledText}>Annulé</Text>
                            </View>
                          )}
                        </View>

                        {lesson.content?.description && !isExpanded && (
                          <Text style={styles.lessonDescriptionPreview} numberOfLines={2}>
                            {lesson.content.description}
                          </Text>
                        )}

                        <View style={styles.lessonMeta}>
                          <Text style={styles.lessonTime}>
                            {lesson.start} - {lesson.end}
                          </Text>
                          {lesson.room && (
                            <>
                              <Text style={styles.lessonDot}>•</Text>
                              <Text style={styles.lessonRoom}>{lesson.room}</Text>
                            </>
                          )}
                        </View>
                      </View>

                      {hasContent && (
                        <View style={styles.expandContainer}>
                          {isExpanded ? (
                            <ChevronUp size={20} color={theme.colors.text.secondary} />
                          ) : (
                            <ChevronDown size={20} color={theme.colors.text.secondary} />
                          )}
                        </View>
                      )}

                      {isExpanded && hasContent && lesson.content?.description && (
                        <View style={styles.contentContainer}>
                          <View style={styles.contentDivider} />
                          
                          <View style={styles.contentSection}>
                            <Text style={styles.contentLabel}>Description complète</Text>
                            <Text style={styles.contentDescription}>
                              {lesson.content.description}
                            </Text>
                          </View>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))
        )}
      </ScrollView>
      
      <QuizModal
        visible={quizModalVisible}
        onClose={() => setQuizModalVisible(false)}
        quiz={quiz}
        loading={quizLoading}
        error={quizError}
      />
    </View>
  );
}

function getSubjectColor(subject: string): string {
  const lower = subject.toLowerCase();
  if (lower.includes("physique") || lower.includes("chimie")) return theme.colors.subjects.physics;
  if (lower.includes("math")) return theme.colors.subjects.math;
  if (lower.includes("anglais") || lower.includes("english")) return theme.colors.subjects.english;
  if (lower.includes("histoire") || lower.includes("geo")) return theme.colors.subjects.history;
  if (lower.includes("sport") || lower.includes("eps")) return theme.colors.subjects.sport;
  if (lower.includes("philo")) return theme.colors.subjects.philosophy;
  if (lower.includes("espagnol")) return theme.colors.subjects.spanish;
  if (lower.includes("dnl")) return theme.colors.subjects.dnl;
  if (lower.includes("scientifique")) return theme.colors.subjects.science;
  if (lower.includes("intervention")) return theme.colors.subjects.intervention;
  return theme.colors.subjects.default;
}

function formatDateHeader(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.toLocaleDateString("fr-FR", { weekday: "long" });
  const dayNum = date.getDate();
  const month = date.toLocaleDateString("fr-FR", { month: "long" });
  return `${day} ${dayNum} ${month}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.light,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.8,
  },
  subjectsScroll: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    gap: 8,
  },
  subjectTab: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#000000",
    borderWidth: 2,
    borderColor: "#3b82f6",
  },
  subjectTabActive: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  subjectTabText: {
    fontSize: 11,
    fontWeight: "700" as const,
    color: "#3b82f6",
    letterSpacing: 0.3,
    textTransform: "uppercase" as const,
  },
  subjectTabTextActive: {
    color: "#ffffff",
  },
  quizButton: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
    backgroundColor: "#6366f1",
    borderRadius: 20,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 5,
  },
  quizText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.3,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 24,
  },
  dateGroup: {
    gap: 12,
  },
  dateHeader: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  dateGroupLessons: {
    gap: 12,
  },
  lessonCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  lessonCardPressed: {
    opacity: 0.8,
  },
  lessonHeader: {
    gap: 8,
  },
  lessonTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  lessonSubject: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
  },
  lessonTitle: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  lessonDescriptionPreview: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    lineHeight: 18,
  },
  canceledBadge: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.5)",
  },
  canceledText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#ef4444",
  },
  lessonMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  lessonTime: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontWeight: "600" as const,
  },
  lessonRoom: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  lessonDot: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  expandContainer: {
    position: "absolute" as const,
    top: 16,
    right: 16,
  },
  contentContainer: {
    marginTop: 12,
    gap: 12,
  },
  contentDivider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginBottom: 4,
  },
  contentSection: {
    gap: 6,
  },
  contentLabel: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  contentDescription: {
    fontSize: 13,
    color: theme.colors.text.primary,
    lineHeight: 19,
  },
});