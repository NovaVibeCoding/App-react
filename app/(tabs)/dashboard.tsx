import { View, ScrollView, StyleSheet, RefreshControl, Pressable, Alert } from "react-native";
import { usePronoteStore } from "../../stores/pronote.store";
import { Text } from "../../ui/Text";
import { theme } from "../../theme";
import { useState, useMemo } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PlayCircle, BookOpen, ListTodo, TrendingUp, LogOut, Settings } from "lucide-react-native";
import type { Lesson, Homework } from "../../services/pronote.types";
import QuizModal from "../../components/QuizModal";
import { generateQuizDuJour, AIGenerationError, fallbackToCloud, type AIErrorType } from "../../services/ai.api";
import type { QuizResponse } from "../../services/gemini.types";
import { useRouter } from "expo-router";
import { SwipeNavigation } from "../../components/SwipeNavigation";
import LocalAIFallbackModal from "../../components/LocalAIFallbackModal";

export default function Dashboard() {
  const insets = useSafeAreaInsets();
  const { data, refresh, clear } = usePronoteStore();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [quizModalVisible, setQuizModalVisible] = useState<boolean>(false);
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [fallbackModalVisible, setFallbackModalVisible] = useState<boolean>(false);
  const [fallbackErrorType, setFallbackErrorType] = useState<AIErrorType>(null);
  
  const average = useMemo(() => {
    const periods = data?.notes.periods ?? [];
    const allGrades: any[] = [];
    periods.forEach(period => {
      if (period.grades && period.grades.length > 0) {
        allGrades.push(...period.grades);
      }
    });
    
    const validGrades = allGrades.filter(g => g.value !== null && g.outOf !== null);
    if (validGrades.length === 0) return 0;
    
    let totalPoints = 0;
    let totalCoef = 0;
    
    validGrades.forEach(g => {
      const normalized = (g.value! / g.outOf!) * 20;
      const coef = g.coefficient ?? 1;
      totalPoints += normalized * coef;
      totalCoef += coef;
    });
    
    return totalCoef > 0 ? totalPoints / totalCoef : 0;
  }, [data]);

  const allLessons = useMemo(() => {
    return [
      ...(data?.lessons.lessons ?? []),
      ...(data?.lessons_next7.lessons ?? []),
    ];
  }, [data]);

  const nextLesson = useMemo((): Lesson | null => {
    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    const futureLessons = allLessons
      .filter(lesson => {
        const lessonDate = lesson.date;
        if (lessonDate > todayStr) return true;
        if (lessonDate === todayStr) {
          const [hours, minutes] = lesson.start.split(":").map(Number);
          const lessonTime = hours * 60 + minutes;
          return lessonTime > currentTime;
        }
        return false;
      })
      .sort((a, b) => {
        const dateCompare = a.date.localeCompare(b.date);
        if (dateCompare !== 0) return dateCompare;
        return a.start.localeCompare(b.start);
      });
    
    return futureLessons[0] || null;
  }, [allLessons]);

  const allHomework = useMemo(() => {
    return [...(data?.homework_next7.homework ?? [])];
  }, [data]);

  const upcomingHomework = useMemo((): Homework[] => {
    const sorted = allHomework
      .filter(h => h.due)
      .sort((a, b) => (a.due ?? "").localeCompare(b.due ?? ""));
    
    if (sorted.length === 0) return [];
    
    const firstDueDate = sorted[0].due;
    return sorted.filter(h => h.due === firstDueDate).slice(0, 3);
  }, [allHomework]);

  async function handleRefresh() {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }

  async function handleQuizDuJour() {
    console.log("[Dashboard] Quiz du jour clicked");
    setQuizModalVisible(true);
    setQuizLoading(true);
    setQuizError(null);
    setQuiz(null);
    
    try {
      const allLessons = [
        ...(data?.lessons.lessons ?? []),
        ...(data?.lessons_next7.lessons ?? []),
      ];
      
      if (allLessons.length === 0) {
        throw new Error("Aucun cours disponible pour générer le quiz");
      }
      
      const result = await generateQuizDuJour(allLessons);
      setQuiz(result.data);
      if (result.usedLocal) {
        console.log("[Dashboard] Used local AI successfully");
      }
    } catch (error: any) {
      console.error("[Dashboard] Quiz generation error:", error);
      
      if (error instanceof AIGenerationError && error.shouldFallback) {
        setFallbackErrorType(error.errorType);
        setQuizModalVisible(false);
        setFallbackModalVisible(true);
      } else {
        setQuizError(error?.message || "Erreur lors de la génération du quiz");
      }
    } finally {
      setQuizLoading(false);
    }
  }

  async function handleSwitchToCloud() {
    console.log("[Dashboard] Switching to cloud AI");
    setFallbackModalVisible(false);
    await fallbackToCloud();
    setTimeout(() => handleQuizDuJour(), 300);
  }

  async function handleLogout() {
    Alert.alert(
      "Déconnexion",
      "Êtes-vous sûr de vouloir vous déconnecter ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Déconnexion",
          style: "destructive",
          onPress: async () => {
            await clear();
            router.replace("/login");
          },
        },
      ]
    );
  }

  return (
    <SwipeNavigation currentRoute="/dashboard">
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.brand.primary}
          />
        }
      >
        <View style={styles.content}>
          <View style={styles.headerSection}>
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>Bonjour 👋</Text>
                <Text style={styles.subgreeting}>SCIENCE FACTOR</Text>
              </View>
              <View style={styles.headerButtons}>
                <Pressable onPress={() => router.push("/settings")} style={styles.settingsButton}>
                  <Settings size={20} color={theme.colors.text.secondary} />
                </Pressable>
                <Pressable onPress={handleLogout} style={styles.logoutButton}>
                  <LogOut size={20} color={theme.colors.text.secondary} />
                </Pressable>
              </View>
            </View>
          </View>

          <AverageCard average={average} />
          
          <QuizCard onPress={handleQuizDuJour} />

          {nextLesson && <NextLessonCard lesson={nextLesson} />}
          
          {upcomingHomework.length > 0 && (
            <UpcomingHomeworkCard homework={upcomingHomework} />
          )}
        </View>
      </ScrollView>
      
      <QuizModal
        visible={quizModalVisible}
        onClose={() => setQuizModalVisible(false)}
        quiz={quiz}
        loading={quizLoading}
        error={quizError}
      />
      
      <LocalAIFallbackModal
        visible={fallbackModalVisible}
        onClose={() => setFallbackModalVisible(false)}
        onSwitchToCloud={handleSwitchToCloud}
        errorType={fallbackErrorType}
      />
    </View>
    </SwipeNavigation>
  );
}

function AverageCard({ average }: { average: number }) {
  return (
    <View style={styles.averageCard}>
      <View style={styles.averageHeader}>
        <TrendingUp size={24} color={theme.colors.brand.primary} />
        <Text style={styles.averageTitle}>Moyenne Générale</Text>
      </View>
      <View style={styles.averageContent}>
        <Text style={styles.averageValue}>
          {average.toFixed(2)}
        </Text>
        <Text style={styles.averageOutOf}>/20</Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${(average / 20) * 100}%` }]} />
      </View>
    </View>
  );
}

function QuizCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable style={styles.quizCard} onPress={onPress}>
      <View style={styles.quizIcon}>
        <PlayCircle size={40} color="#ffffff" />
      </View>
      <View style={styles.quizContent}>
        <Text style={styles.quizTitle}>Quiz du Jour</Text>
        <Text style={styles.quizSubtitle}>Testez vos connaissances</Text>
      </View>
    </Pressable>
  );
}

function NextLessonCard({ lesson }: { lesson: Lesson }) {
  return (
    <View style={styles.lessonCard}>
      <View style={styles.lessonHeader}>
        <BookOpen size={20} color={theme.colors.brand.primary} />
        <Text style={styles.lessonHeaderTitle}>Prochain Cours</Text>
      </View>
      <View style={styles.lessonContent}>
        <Text style={styles.lessonSubject}>{lesson.subjectLabel}</Text>
        <View style={styles.lessonMeta}>
          <Text style={styles.lessonMetaText}>
            {formatDate(lesson.date)} • {lesson.start}–{lesson.end}
          </Text>
          {lesson.room && (
            <Text style={styles.lessonMetaText}>Salle {lesson.room}</Text>
          )}
        </View>
        {lesson.content?.title && (
          <Text style={styles.lessonTitle} numberOfLines={2}>
            {lesson.content.title}
          </Text>
        )}
      </View>
    </View>
  );
}

function UpcomingHomeworkCard({ homework }: { homework: Homework[] }) {
  const dueDate = homework[0]?.due;
  
  return (
    <View style={styles.homeworkCard}>
      <View style={styles.homeworkHeader}>
        <ListTodo size={20} color={theme.colors.warning} />
        <Text style={styles.homeworkHeaderTitle}>Devoirs Imminents</Text>
      </View>
      {dueDate && (
        <Text style={styles.homeworkDueDate}>Pour le {formatDate(dueDate)}</Text>
      )}
      <View style={styles.homeworkList}>
        {homework.map((hw, idx) => (
          <View key={hw.id} style={styles.homeworkItem}>
            <View style={[styles.homeworkDot, { backgroundColor: getSubjectColor(hw.subjectLabel) }]} />
            <View style={styles.homeworkItemContent}>
              <Text style={styles.homeworkSubject}>{hw.subjectLabel}</Text>
              <Text style={styles.homeworkDescription} numberOfLines={2}>
                {hw.title || hw.description || "Sans titre"}
              </Text>
            </View>
          </View>
        ))}
      </View>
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
  return theme.colors.subjects.default;
}

function formatDate(dateStr: string): string {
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
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  headerSection: {
    marginBottom: 8,
  },
  headerTop: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
  },
  greeting: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.8,
  },
  subgreeting: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
    letterSpacing: -0.2,
  },
  headerButtons: {
    flexDirection: 'row' as const,
    gap: 8,
  },
  settingsButton: {
    padding: 8,
    backgroundColor: theme.colors.card.light,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  logoutButton: {
    padding: 8,
    backgroundColor: theme.colors.card.light,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  averageCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: theme.colors.brand.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  averageHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 20,
  },
  averageTitle: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
  },
  averageContent: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 16,
  },
  averageValue: {
    fontSize: 56,
    fontWeight: "700" as const,
    color: theme.colors.brand.primary,
    letterSpacing: -2,
  },
  averageOutOf: {
    fontSize: 32,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    marginLeft: 8,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: "rgba(94, 234, 212, 0.1)",
    borderRadius: 8,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: theme.colors.brand.primary,
    borderRadius: 8,
  },
  quizCard: {
    backgroundColor: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    borderRadius: 24,
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
    overflow: "hidden",
  },
  quizIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  quizContent: {
    flex: 1,
  },
  quizTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  quizSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
    letterSpacing: -0.2,
  },
  lessonCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  lessonHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  lessonHeaderTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  lessonContent: {
    gap: 8,
  },
  lessonSubject: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.5,
  },
  lessonMeta: {
    gap: 4,
  },
  lessonMetaText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    letterSpacing: -0.2,
  },
  lessonTitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginTop: 4,
    lineHeight: 20,
  },
  homeworkCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  homeworkHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  homeworkHeaderTitle: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  homeworkDueDate: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: theme.colors.warning,
    marginBottom: 16,
  },
  homeworkList: {
    gap: 16,
  },
  homeworkItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  homeworkDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginTop: 4,
  },
  homeworkItemContent: {
    flex: 1,
    gap: 4,
  },
  homeworkSubject: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.2,
  },
  homeworkDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
});
