import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useMemo, useState } from "react";
import { usePronoteStore } from "../../stores/pronote.store";
import { Text } from "../../ui/Text";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../theme";
import { CheckCircle2, Circle, Lightbulb } from "lucide-react-native";
import EmptyState from "../../components/EmptyState";
import type { Homework } from "../../services/pronote.types";
import HelpIAModal from "../../components/HelpIAModal";
import { generateHelpIA, AIGenerationError, fallbackToCloud, type AIErrorType } from "../../services/ai.api";
import type { HelpIAResponse } from "../../services/gemini.types";
import LocalAIFallbackModal from "../../components/LocalAIFallbackModal";
import { useDynamicSubjectColor } from "../../utils/getDynamicSubjectColor";

export default function HomeworkPage() {
  const insets = useSafeAreaInsets();
  const { data } = usePronoteStore();
  const [helpModalVisible, setHelpModalVisible] = useState<boolean>(false);
  const [help, setHelp] = useState<HelpIAResponse | null>(null);
  const [helpLoading, setHelpLoading] = useState<boolean>(false);
  const [helpError, setHelpError] = useState<string | null>(null);
  const [currentHomework, setCurrentHomework] = useState<Homework | null>(null);
  const [fallbackModalVisible, setFallbackModalVisible] = useState<boolean>(false);
  const [fallbackErrorType, setFallbackErrorType] = useState<AIErrorType>(null);
  
  const groupedHomework = useMemo(() => {
    const homework = data?.homework_next7.homework ?? [];
    const groups: Record<string, Homework[]> = {};
    
    homework.forEach(hw => {
      const givenDate = hw.given || "Sans date";
      if (!groups[givenDate]) {
        groups[givenDate] = [];
      }
      groups[givenDate].push(hw);
    });
    
    return Object.entries(groups)
      .sort((a, b) => {
        if (a[0] === "Sans date") return 1;
        if (b[0] === "Sans date") return -1;
        return a[0].localeCompare(b[0]);
      })
      .map(([date, items]) => ({ date, items }));
  }, [data]);

  const totalHomework = useMemo(() => {
    return (data?.homework_next7.homework ?? []).length;
  }, [data]);

  const completedHomework = useMemo(() => {
    return (data?.homework_next7.homework ?? []).filter(h => h.done).length;
  }, [data]);

  async function handleHelpIA(homework: Homework) {
    console.log("[Homework] Help IA clicked for:", homework.id);
    setCurrentHomework(homework);
    setHelpModalVisible(true);
    setHelpLoading(true);
    setHelpError(null);
    setHelp(null);
    
    try {
      const result = await generateHelpIA(homework);
      setHelp(result.data);
      if (result.usedLocal) {
        console.log("[Homework] Used local AI successfully");
      }
    } catch (error: any) {
      console.error("[Homework] Help IA generation error:", error);
      
      if (error instanceof AIGenerationError && error.shouldFallback) {
        setFallbackErrorType(error.errorType);
        setHelpModalVisible(false);
        setFallbackModalVisible(true);
      } else {
        setHelpError(error?.message || "Erreur lors de la génération de l'aide");
      }
    } finally {
      setHelpLoading(false);
    }
  }

  async function handleSwitchToCloud() {
    console.log("[Homework] Switching to cloud AI");
    setFallbackModalVisible(false);
    await fallbackToCloud();
    
    if (currentHomework) {
      setTimeout(() => handleHelpIA(currentHomework), 300);
    }
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>Tâches</Text>
          <View style={styles.stats}>
            <Text style={styles.statsText}>
              {completedHomework}/{totalHomework} terminés
            </Text>
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {groupedHomework.length === 0 ? (
          <EmptyState 
            title="Aucun devoir" 
            subtitle="Connectez-vous pour voir vos devoirs"
          />
        ) : (
          groupedHomework.map((group) => (
            <View key={group.date} style={styles.dateGroup}>
              <Text style={styles.dateHeader}>{formatDateHeader(group.date)}</Text>
              <View style={styles.homeworkList}>
                {group.items.map((homework) => (
                  <HomeworkItem key={homework.id} homework={homework} onHelpPress={handleHelpIA} />
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
      
      <HelpIAModal
        visible={helpModalVisible}
        onClose={() => setHelpModalVisible(false)}
        help={help}
        loading={helpLoading}
        error={helpError}
        homeworkTitle={currentHomework?.title || currentHomework?.description || "Sans titre"}
      />
      
      <LocalAIFallbackModal
        visible={fallbackModalVisible}
        onClose={() => setFallbackModalVisible(false)}
        onSwitchToCloud={handleSwitchToCloud}
        errorType={fallbackErrorType}
      />
    </View>
  );
}

function HomeworkItem({ homework, onHelpPress }: { homework: Homework; onHelpPress: (homework: Homework) => void }) {
  const borderColor = useDynamicSubjectColor(homework.subjectLabel);
  const statusText = homework.done ? "Fait" : "À faire";
  const statusColor = homework.done ? theme.colors.success : theme.colors.warning;

  return (
    <View style={[styles.homeworkCard, { borderLeftColor: borderColor }]}>
      <View style={styles.homeworkHeader}>
        <View style={styles.homeworkStatus}>
          {homework.done ? (
            <CheckCircle2 size={24} color={theme.colors.success} />
          ) : (
            <Circle size={24} color={theme.colors.text.secondary} />
          )}
        </View>
        <View style={styles.homeworkContent}>
          <View style={styles.homeworkTopRow}>
            <Text style={styles.homeworkSubject}>{homework.subjectLabel}</Text>
            <Text style={[styles.homeworkStatus, { color: statusColor }]}>
              {statusText}
            </Text>
          </View>
          <Text style={styles.homeworkTitle} numberOfLines={2}>
            {homework.title || homework.description || "Sans titre"}
          </Text>
          {homework.description && homework.title && (
            <Text style={styles.homeworkDescription} numberOfLines={3}>
              {homework.description}
            </Text>
          )}
        </View>
      </View>
      
      <Pressable 
        onPress={() => onHelpPress(homework)} 
        style={styles.helpButton}
      >
        <Lightbulb size={20} color="#fbbf24" />
        <Text style={styles.helpButtonText}>Help IA</Text>
      </Pressable>
    </View>
  );
}



function formatDateHeader(dateStr: string): string {
  if (dateStr === "Sans date") return dateStr;
  
  const date = new Date(dateStr);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const tomorrowOnly = new Date(tomorrow.getFullYear(), tomorrow.getMonth(), tomorrow.getDate());
  
  if (dateOnly.getTime() === todayOnly.getTime()) {
    return "Aujourd'hui";
  } else if (dateOnly.getTime() === tomorrowOnly.getTime()) {
    return "Demain";
  }
  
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
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.8,
  },
  stats: {
    backgroundColor: theme.colors.card.light,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statsText: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: theme.colors.brand.primary,
    letterSpacing: -0.2,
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
  homeworkList: {
    gap: 12,
  },
  homeworkCard: {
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
  homeworkHeader: {
    flexDirection: "row",
    gap: 12,
  },
  homeworkStatus: {
    paddingTop: 2,
  },
  homeworkContent: {
    flex: 1,
    gap: 6,
  },
  homeworkTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  homeworkSubject: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    flex: 1,
  },
  homeworkStatusText: {
    fontSize: 12,
    fontWeight: "600" as const,
    letterSpacing: -0.2,
  },
  homeworkTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
    lineHeight: 22,
  },
  homeworkDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    lineHeight: 20,
  },
  helpButton: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(251, 191, 36, 0.15)",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.3)",
  },
  helpButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#fbbf24",
    letterSpacing: -0.2,
  },
});
