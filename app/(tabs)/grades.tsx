import { useState, useMemo } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { usePronoteStore } from "../../stores/pronote.store";
import { Text } from "../../ui/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../theme";
import EmptyState from "../../components/EmptyState";
import SimpleLineGraph from "../../components/SimpleLineGraph";

export default function Grades() {
  const insets = useSafeAreaInsets();
  const { data } = usePronoteStore();
  
  const periods = useMemo(() => {
    const allPeriods = data?.notes.periods ?? [];
    return allPeriods.filter(p => p.grades && p.grades.length > 0);
  }, [data]);
  
  const [selectedPeriod, setSelectedPeriod] = useState<number>(0);

  const currentPeriod = periods[selectedPeriod];
  const allGrades = useMemo(() => currentPeriod?.grades ?? [], [currentPeriod]);

  const graphData = useMemo(() => {
    const validGrades = allGrades
      .filter(g => g.date && g.value !== null && g.outOf !== null)
      .sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime());

    if (validGrades.length === 0) {
      return [];
    }

    let runningTotal = 0;
    let runningCoef = 0;
    
    return validGrades.map((grade) => {
      const normalized = (grade.value! / grade.outOf!) * 20;
      const coef = grade.coefficient ?? 1;
      runningTotal += normalized * coef;
      runningCoef += coef;
      const average = runningTotal / runningCoef;
      
      return {
        date: new Date(grade.date!),
        value: average,
      };
    });
  }, [allGrades]);

  const average = useMemo(() => {
    if (allGrades.length === 0) return 0;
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
  }, [allGrades]);

  const gradesBySubject = useMemo(() => {
    const bySubject: Record<string, typeof allGrades> = {};
    allGrades.forEach(g => {
      if (!bySubject[g.subjectId]) {
        bySubject[g.subjectId] = [];
      }
      bySubject[g.subjectId].push(g);
    });
    return Object.entries(bySubject)
      .map(([subjectId, grades]) => ({
        subjectId,
        subjectLabel: grades[0].subjectLabel,
        grades: grades.sort((a, b) => new Date(a.date!).getTime() - new Date(b.date!).getTime()),
      }))
      .sort((a, b) => a.subjectLabel.localeCompare(b.subjectLabel));
  }, [allGrades]);

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <Text style={styles.title}>Notes</Text>
        
        {periods.length > 1 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.periodsScroll}
          >
            {periods.map((period, idx) => (
              <Pressable 
                key={period.name} 
                onPress={() => setSelectedPeriod(idx)}
                style={[
                  styles.periodTab,
                  selectedPeriod === idx && styles.periodTabActive
                ]}
              >
                <Text style={[
                  styles.periodTabText,
                  selectedPeriod === idx && styles.periodTabTextActive
                ]}>
                  {period.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.averageCard}>
          <Text style={styles.averageValue}>{average.toFixed(2)}</Text>
          <Text style={styles.averageLabel}>Moyenne Générale</Text>
          
          {graphData.length > 0 && (
            <View style={styles.graphContainer}>
              <SimpleLineGraph data={graphData} />
            </View>
          )}
        </View>

        <View style={styles.subjectsSection}>
          <Text style={styles.sectionTitle}>Par Matière</Text>
          {gradesBySubject.length > 0 ? (
            <View style={styles.subjectsList}>
              {gradesBySubject.map((subject) => {
                const subjectAvg = calculateSubjectAverage(subject.grades);
                const subjectColor = getSubjectColor(subject.subjectLabel);
                
                return (
                  <View key={subject.subjectId} style={[styles.subjectCard, { borderLeftColor: subjectColor, borderLeftWidth: 4 }]}>
                    <View style={styles.subjectHeader}>
                      <Text style={styles.subjectName}>{subject.subjectLabel}</Text>
                      <Text style={[styles.subjectAverage, { color: subjectColor }]}>
                        {subjectAvg.toFixed(2)}/20
                      </Text>
                    </View>
                    
                    <View style={styles.gradesList}>
                      {subject.grades.map((grade, gIdx) => (
                        <View key={`grade-${gIdx}`} style={styles.gradeItem}>
                          <View style={styles.gradeHeader}>
                            <Text style={styles.gradeTitle} numberOfLines={1}>
                              {grade.comment || `Note ${gIdx + 1}`}
                            </Text>
                            {grade.date && (
                              <Text style={styles.gradeDate}>
                                {formatDate(grade.date)}
                              </Text>
                            )}
                          </View>
                          <View style={styles.gradeValueRow}>
                            <View style={[styles.gradeValueDot, { backgroundColor: subjectColor }]} />
                            <Text style={styles.gradeValue}>
                              {grade.value ?? "—"}/{grade.outOf ?? "20"}
                            </Text>
                            {grade.coefficient && grade.coefficient !== 1 && (
                              <Text style={styles.gradeCoef}>coef. {grade.coefficient}</Text>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
          ) : (
            <EmptyState title="Aucune note" subtitle="Connectez-vous pour voir vos notes" />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function calculateSubjectAverage(grades: any[]): number {
  const validGrades = grades.filter(g => g.value !== null && g.outOf !== null);
  if (validGrades.length === 0) return 0;
  
  let total = 0;
  let count = 0;
  
  validGrades.forEach(g => {
    const normalized = (g.value / g.outOf) * 20;
    const coef = g.coefficient ?? 1;
    total += normalized * coef;
    count += coef;
  });
  
  return count > 0 ? total / count : 0;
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
  return theme.colors.subjects.default;
}

function formatDate(date: string): string {
  const d = new Date(date);
  return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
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
    marginBottom: 12,
  },
  periodsScroll: {
    gap: 8,
  },
  periodTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: theme.colors.card.light,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  periodTabActive: {
    backgroundColor: "rgba(94, 234, 212, 0.2)",
    borderColor: theme.colors.brand.primary,
  },
  periodTabText: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    fontWeight: "600" as const,
    letterSpacing: -0.2,
  },
  periodTabTextActive: {
    color: theme.colors.brand.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    gap: 24,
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
  averageValue: {
    fontSize: 56,
    fontWeight: "700" as const,
    color: theme.colors.brand.primary,
    letterSpacing: -2,
  },
  averageLabel: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 4,
    marginBottom: 20,
    letterSpacing: -0.2,
  },
  graphContainer: {
    height: 150,
    marginTop: 8,
  },
  subjectsSection: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  subjectsList: {
    gap: 12,
  },
  subjectCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  subjectHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    marginBottom: 12,
  },
  subjectName: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
  },
  subjectAverage: {
    fontSize: 18,
    fontWeight: "700" as const,
    letterSpacing: -0.3,
  },
  gradesList: {
    gap: 12,
  },
  gradeItem: {
    gap: 6,
  },
  gradeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  gradeTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.2,
  },
  gradeDate: {
    fontSize: 12,
    color: theme.colors.text.secondary,
  },
  gradeValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  gradeValueDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  gradeValue: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontWeight: "600" as const,
  },
  gradeCoef: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    backgroundColor: "rgba(94, 234, 212, 0.1)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
});
