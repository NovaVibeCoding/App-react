import { View, ScrollView, StyleSheet, Pressable, ActivityIndicator } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import { Cloud, HardDrive, CheckCircle2, AlertCircle } from "lucide-react-native";
import { Stack } from "expo-router";
import { useState, useEffect } from "react";
import { useSettingsStore, type AIMode } from "../stores/settings.store";
import { pingLocalAI } from "../services/local-ai.api";

export default function AISettings() {
  const { aiMode, setAIMode, loaded, loadSettings } = useSettingsStore();
  const [isChecking, setIsChecking] = useState(false);
  const [localAIStatus, setLocalAIStatus] = useState<"available" | "unavailable" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!loaded) {
      loadSettings();
    }
  }, [loaded, loadSettings]);

  const handleAIModeChange = async (mode: AIMode) => {
    if (mode === "local") {
      setIsChecking(true);
      setErrorMessage(null);
      setLocalAIStatus(null);

      console.log("[AISettings] Testing local AI availability...");
      const isAvailable = await pingLocalAI();

      if (isAvailable) {
        console.log("[AISettings] Local AI available");
        setLocalAIStatus("available");
        await setAIMode("local");
        setErrorMessage(null);
      } else {
        console.log("[AISettings] Local AI unavailable");
        setLocalAIStatus("unavailable");
        setErrorMessage("Serveur local indisponible");
      }

      setIsChecking(false);
    } else {
      await setAIMode("cloud");
      setErrorMessage(null);
      setLocalAIStatus(null);
    }
  };

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: "Intelligence Artificielle",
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
            <Text style={styles.sectionTitle}>Choisissez votre mode d&apos;IA</Text>
            <Text style={styles.sectionDescription}>
              Sélectionnez le mode d&apos;intelligence artificielle que vous souhaitez utiliser
            </Text>

            <View style={styles.aiOptionsContainer}>
              <Pressable
                style={[
                  styles.aiOption,
                  aiMode === "cloud" && styles.aiOptionActive,
                ]}
                onPress={() => handleAIModeChange("cloud")}
              >
                <View style={styles.aiOptionLeft}>
                  <View style={[
                    styles.aiOptionIcon,
                    aiMode === "cloud" && styles.aiOptionIconActive,
                  ]}>
                    <Cloud size={24} color={aiMode === "cloud" ? theme.colors.brand.primary : theme.colors.text.secondary} />
                  </View>
                  <View style={styles.aiOptionContent}>
                    <Text style={[
                      styles.aiOptionTitle,
                      aiMode === "cloud" && styles.aiOptionTitleActive,
                    ]}>Gemini Cloud</Text>
                    <Text style={styles.aiOptionDescription}>
                      IA cloud rapide et fiable
                    </Text>
                  </View>
                </View>
                {aiMode === "cloud" && (
                  <CheckCircle2 size={24} color={theme.colors.brand.primary} />
                )}
              </Pressable>

              <Pressable
                style={[
                  styles.aiOption,
                  aiMode === "local" && styles.aiOptionActive,
                ]}
                onPress={() => handleAIModeChange("local")}
                disabled={isChecking}
              >
                <View style={styles.aiOptionLeft}>
                  <View style={[
                    styles.aiOptionIcon,
                    aiMode === "local" && styles.aiOptionIconActive,
                  ]}>
                    <HardDrive size={24} color={aiMode === "local" ? theme.colors.brand.primary : theme.colors.text.secondary} />
                  </View>
                  <View style={styles.aiOptionContent}>
                    <Text style={[
                      styles.aiOptionTitle,
                      aiMode === "local" && styles.aiOptionTitleActive,
                    ]}>IA locale</Text>
                    <Text style={styles.aiOptionDescription}>
                      Serveur local personnel
                    </Text>
                  </View>
                </View>
                {isChecking ? (
                  <ActivityIndicator size="small" color={theme.colors.brand.primary} />
                ) : aiMode === "local" && localAIStatus === "available" ? (
                  <CheckCircle2 size={24} color={theme.colors.brand.primary} />
                ) : null}
              </Pressable>

              {aiMode === "local" && localAIStatus === "available" && (
                <View style={styles.statusBox}>
                  <CheckCircle2 size={20} color="#10b981" />
                  <Text style={styles.statusTextSuccess}>
                    IA locale disponible
                  </Text>
                </View>
              )}

              {errorMessage && (
                <View style={styles.errorBox}>
                  <AlertCircle size={20} color="#ef4444" />
                  <Text style={styles.errorText}>{errorMessage}</Text>
                </View>
              )}
            </View>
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
  sectionTitle: {
    fontSize: 24,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.6,
    marginTop: 8,
  },
  sectionDescription: {
    fontSize: 15,
    color: theme.colors.text.secondary,
    letterSpacing: -0.2,
    lineHeight: 22,
    marginBottom: 8,
  },
  aiOptionsContainer: {
    gap: 12,
  },
  aiOption: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: theme.colors.border,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    justifyContent: "space-between" as const,
  },
  aiOptionActive: {
    borderColor: theme.colors.brand.primary,
    backgroundColor: "rgba(94, 234, 212, 0.05)",
  },
  aiOptionLeft: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 12,
    flex: 1,
  },
  aiOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(107, 114, 128, 0.1)",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  aiOptionIconActive: {
    backgroundColor: "rgba(94, 234, 212, 0.15)",
  },
  aiOptionContent: {
    flex: 1,
    gap: 2,
  },
  aiOptionTitle: {
    fontSize: 17,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.3,
  },
  aiOptionTitleActive: {
    color: theme.colors.brand.primary,
  },
  aiOptionDescription: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    letterSpacing: -0.2,
  },
  statusBox: {
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(16, 185, 129, 0.2)",
  },
  statusTextSuccess: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#10b981",
    letterSpacing: -0.2,
  },
  errorBox: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 8,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.2)",
  },
  errorText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#ef4444",
    letterSpacing: -0.2,
  },
});
