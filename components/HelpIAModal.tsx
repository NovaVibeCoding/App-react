import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import {
  X,
  Lightbulb,
  CheckSquare,
  AlertTriangle,
  Sparkles,
  FileText,
} from "lucide-react-native";
import type { HelpIAResponse } from "../services/gemini.types";

type HelpIAModalProps = {
  visible: boolean;
  onClose: () => void;
  help: HelpIAResponse | null;
  loading: boolean;
  error: string | null;
  homeworkTitle: string;
};

export default function HelpIAModal({
  visible,
  onClose,
  help,
  loading,
  error,
  homeworkTitle,
}: HelpIAModalProps) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Lightbulb size={24} color="#fbbf24" />
            </View>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Aide IA</Text>
              <Text style={styles.headerSubtitle} numberOfLines={1}>
                {homeworkTitle}
              </Text>
            </View>
          </View>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.colors.text.primary} />
          </Pressable>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.brand.primary} />
            <Text style={styles.loadingText}>Génération de l&apos;aide en cours...</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={onClose} style={styles.errorButton}>
              <Text style={styles.errorButtonText}>Fermer</Text>
            </Pressable>
          </View>
        )}

        {!loading && !error && help && (
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <FileText size={20} color="#6366f1" />
                <Text style={styles.sectionTitle}>Reformulation</Text>
              </View>
              <Text style={styles.sectionText}>{help.aide.reformulation}</Text>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <CheckSquare size={20} color="#10b981" />
                <Text style={styles.sectionTitle}>Plan d&apos;action</Text>
              </View>
              <View style={styles.list}>
                {help.aide.plan.map((step, idx) => (
                  <View key={idx} style={styles.listItem}>
                    <View style={styles.listBullet}>
                      <Text style={styles.listBulletText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.listText}>{step}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <CheckSquare size={20} color="#8b5cf6" />
                <Text style={styles.sectionTitle}>Checklist</Text>
              </View>
              <View style={styles.list}>
                {help.aide.checklist.map((item, idx) => (
                  <View key={idx} style={styles.listItem}>
                    <View style={styles.listCheck} />
                    <Text style={styles.listText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <AlertTriangle size={20} color="#f59e0b" />
                <Text style={styles.sectionTitle}>Erreurs fréquentes</Text>
              </View>
              <View style={styles.list}>
                {help.aide.erreurs_frequentes.map((erreur, idx) => (
                  <View key={idx} style={styles.warningItem}>
                    <Text style={styles.warningText}>⚠️ {erreur}</Text>
                  </View>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Sparkles size={20} color="#ec4899" />
                <Text style={styles.sectionTitle}>Astuces & Tips</Text>
              </View>
              <View style={styles.list}>
                {help.aide.astuces.map((astuce, idx) => (
                  <View key={idx} style={styles.tipItem}>
                    <Text style={styles.tipText}>💡 {astuce}</Text>
                  </View>
                ))}
              </View>
            </View>

            {help.aide.exemples_generiques.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <FileText size={20} color="#0891b2" />
                  <Text style={styles.sectionTitle}>Exemples d&apos;amorçage</Text>
                </View>
                <View style={styles.list}>
                  {help.aide.exemples_generiques.map((exemple, idx) => (
                    <View key={idx} style={styles.exampleItem}>
                      <Text style={styles.exampleText}>{exemple}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.light,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.card.light,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "rgba(251, 191, 36, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.error,
    textAlign: "center",
  },
  errorButton: {
    backgroundColor: theme.colors.brand.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#ffffff",
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
  },
  sectionText: {
    fontSize: 15,
    color: theme.colors.text.primary,
    lineHeight: 22,
    backgroundColor: theme.colors.card.light,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  list: {
    gap: 12,
  },
  listItem: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: theme.colors.card.light,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  listBullet: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#10b981",
    alignItems: "center",
    justifyContent: "center",
  },
  listBulletText: {
    fontSize: 13,
    fontWeight: "700" as const,
    color: "#ffffff",
  },
  listCheck: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#8b5cf6",
    marginTop: 2,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  warningItem: {
    backgroundColor: "rgba(245, 158, 11, 0.1)",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.3)",
  },
  warningText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  tipItem: {
    backgroundColor: "rgba(236, 72, 153, 0.1)",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(236, 72, 153, 0.3)",
  },
  tipText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },
  exampleItem: {
    backgroundColor: "rgba(8, 145, 178, 0.1)",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(8, 145, 178, 0.3)",
  },
  exampleText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
    fontFamily: "monospace" as const,
  },
});
