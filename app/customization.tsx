import { View, ScrollView, StyleSheet, Pressable, Alert } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import { useState, useEffect } from "react";
import { Check } from "lucide-react-native";
import { useSettingsStore } from "../stores/settings.store";
import { Stack } from "expo-router";

const AVAILABLE_COLORS = [
  "#dc2626", "#ea580c", "#f59e0b", "#facc15", 
  "#65a30d", "#10b981", "#0d9488", "#0891b2",
  "#2563eb", "#6366f1", "#9333ea", "#c026d3",
  "#e11d48", "#6b7280",
];

const SUBJECTS = [
  { key: "physics", label: "Physique-Chimie" },
  { key: "math", label: "Mathématiques" },
  { key: "english", label: "Anglais" },
  { key: "history", label: "Histoire-Géo" },
  { key: "sport", label: "EPS" },
  { key: "philosophy", label: "Philosophie" },
  { key: "intervention", label: "Intervention" },
  { key: "spanish", label: "Espagnol" },
  { key: "dnl", label: "DNL" },
  { key: "science", label: "Sciences" },
];

export default function Customization() {
  const { subjectColors, setSubjectColor, loadSettings, resetToDefaults } = useSettingsStore();
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  function handleColorSelect(subject: string, color: string) {
    setSubjectColor(subject, color);
    setExpandedSubject(null);
  }

  function handleReset() {
    Alert.alert(
      "Réinitialiser les couleurs",
      "Voulez-vous réinitialiser toutes les couleurs par défaut ?",
      [
        {
          text: "Annuler",
          style: "cancel",
        },
        {
          text: "Réinitialiser",
          style: "destructive",
          onPress: resetToDefaults,
        },
      ]
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: "Couleurs des matières",
          headerShown: true,
          headerStyle: {
            backgroundColor: theme.colors.bg.light,
          },
          headerTintColor: theme.colors.text.primary,
          headerTitleStyle: {
            fontWeight: "700",
          },
        }} 
      />
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <Text style={styles.description}>
              Personnalisez les couleurs de chaque matière
            </Text>

            {SUBJECTS.map((subject) => {
              const currentColor = subjectColors[subject.key] ?? theme.colors.subjects.default;
              const isExpanded = expandedSubject === subject.key;

              return (
                <View key={subject.key} style={styles.subjectItem}>
                  <Pressable
                    style={styles.subjectButton}
                    onPress={() => setExpandedSubject(isExpanded ? null : subject.key)}
                  >
                    <View style={styles.subjectInfo}>
                      <View style={[styles.colorDot, { backgroundColor: currentColor }]} />
                      <Text style={styles.subjectLabel}>{subject.label}</Text>
                    </View>
                  </Pressable>

                  {isExpanded && (
                    <View style={styles.colorPicker}>
                      <View style={styles.colorGrid}>
                        {AVAILABLE_COLORS.map((color) => (
                          <Pressable
                            key={color}
                            style={[styles.colorOption, { backgroundColor: color }]}
                            onPress={() => handleColorSelect(subject.key, color)}
                          >
                            {currentColor === color && (
                              <Check size={16} color="#ffffff" strokeWidth={3} />
                            )}
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  )}
                </View>
              );
            })}

            <Pressable style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>Réinitialiser les couleurs</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </>
  );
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
    gap: 16,
  },
  description: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  subjectItem: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden" as const,
  },
  subjectButton: {
    padding: 16,
  },
  subjectInfo: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
  },
  colorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  subjectLabel: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
  },
  colorPicker: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  colorGrid: {
    flexDirection: "row" as const,
    flexWrap: "wrap" as const,
    gap: 12,
  },
  colorOption: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  resetButton: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    alignItems: "center" as const,
    marginTop: 8,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    letterSpacing: -0.3,
  },
});
