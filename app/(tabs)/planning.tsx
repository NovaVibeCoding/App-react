import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo, useState, useEffect, useCallback, useRef } from "react";
import { usePronoteStore } from "../../stores/pronote.store";
import { Text } from "../../ui/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../theme";
import { Calendar } from "lucide-react-native";
import LessonCard from "../../components/LessonCard";
import EmptyState from "../../components/EmptyState";
import type { Lesson } from "../../services/pronote.types";

export default function Planning() {
  const insets = useSafeAreaInsets();
  const { data } = usePronoteStore();
  
  const allLessons = useMemo(() => {
    return [
      ...(data?.lessons.lessons ?? []),
      ...(data?.lessons_next7.lessons ?? []),
    ];
  }, [data]);

  const lessonsByDate = useMemo(() => {
    const byDate: Record<string, Lesson[]> = {};
    allLessons.forEach(lesson => {
      if (!byDate[lesson.date]) {
        byDate[lesson.date] = [];
      }
      byDate[lesson.date].push(lesson);
    });
    
    return Object.entries(byDate)
      .map(([date, lessons]) => ({
        date,
        lessons: lessons.sort((a, b) => a.start.localeCompare(b.start)),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [allLessons]);

  const findTodayOrNextIndex = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayIndex = lessonsByDate.findIndex(day => day.date === today);
    if (todayIndex >= 0) return todayIndex;
    
    const nextIndex = lessonsByDate.findIndex(day => day.date > today);
    return nextIndex >= 0 ? nextIndex : 0;
  }, [lessonsByDate]);

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const daysScrollRef = useRef<ScrollView>(null);
  
  useEffect(() => {
    const todayIndex = findTodayOrNextIndex();
    setSelectedDayIndex(todayIndex);
    
    if (daysScrollRef.current && todayIndex > 0) {
      setTimeout(() => {
        daysScrollRef.current?.scrollTo({ x: todayIndex * 80, animated: true });
      }, 100);
    }
  }, [findTodayOrNextIndex]);

  const selectedDay = lessonsByDate[selectedDayIndex] ?? lessonsByDate[0];

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.dateSelector}>
          <Text style={styles.dayLabel}>
            {selectedDay ? formatDayLabel(selectedDay.date) : "Aucun cours"}
          </Text>
        </View>
        
        <Pressable style={styles.iconButton}>
          <Calendar size={24} color="#ff5722" />
        </Pressable>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {lessonsByDate.length > 1 && (
          <ScrollView 
            ref={daysScrollRef}
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.daysScroll}
          >
            {lessonsByDate.map((day, idx) => (
              <Pressable
                key={day.date}
                onPress={() => setSelectedDayIndex(idx)}
                style={[
                  styles.dayTab,
                  selectedDayIndex === idx && styles.dayTabActive
                ]}
              >
                <Text style={[
                  styles.dayTabText,
                  selectedDayIndex === idx && styles.dayTabTextActive
                ]}>
                  {formatShortDay(day.date)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
        
        <View style={styles.content}>
          {selectedDay ? (
            selectedDay.lessons.map((lesson, idx) => {
              const isPause = lesson.subjectLabel.toLowerCase().includes("pause");
              
              if (isPause) {
                return (
                  <View key={`${lesson.date}-${idx}`} style={styles.pauseContainer}>
                    <View style={styles.pauseCard}>
                      <Text style={styles.pauseIcon}>🍽️</Text>
                      <Text style={styles.pauseText}>Pause méridienne</Text>
                      <Text style={styles.pauseDuration}>1 heure</Text>
                    </View>
                  </View>
                );
              }

              return (
                <View key={`${lesson.date}-${idx}`} style={styles.lessonContainer}>
                  <View style={styles.timeColumn}>
                    <Text style={styles.timeStart}>{lesson.start}</Text>
                    <Text style={styles.timeEnd}>{lesson.end}</Text>
                  </View>
                  
                  <View style={styles.lessonContent}>
                    <LessonCard lesson={lesson} />
                  </View>
                </View>
              );
            })
          ) : (
            <EmptyState 
              title="Aucun cours" 
              subtitle="Connectez-vous pour voir votre emploi du temps"
            />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function formatDayLabel(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.toLocaleDateString("fr-FR", { weekday: "long" });
  const dayNum = date.getDate();
  const month = date.toLocaleDateString("fr-FR", { month: "long" });
  
  return `${day} ${dayNum} ${month}`;
}

function formatShortDay(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.toLocaleDateString("fr-FR", { weekday: "short" });
  const dayNum = date.getDate();
  
  return `${day} ${dayNum}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.light,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  dateSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  dayLabel: {
    fontSize: 18,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
  },
  iconButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 87, 34, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  lessonContainer: {
    flexDirection: "row",
    gap: 12,
  },
  timeColumn: {
    width: 60,
    alignItems: "flex-end",
    paddingTop: 4,
  },
  timeStart: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
  },
  timeEnd: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  lessonContent: {
    flex: 1,
  },
  pauseContainer: {
    paddingLeft: 72,
  },
  pauseCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  pauseIcon: {
    fontSize: 24,
  },
  pauseText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
  },
  pauseDuration: {
    fontSize: 14,
    color: theme.colors.text.secondary,
  },
  daysScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  dayTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.card.light,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  dayTabActive: {
    backgroundColor: "rgba(255, 87, 34, 0.2)",
    borderColor: "#ff5722",
  },
  dayTabText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
  },
  dayTabTextActive: {
    color: "#ff5722",
  },
});
