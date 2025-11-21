import { View, StyleSheet, Modal, Pressable } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import { AlertTriangle, Wifi, WifiOff } from "lucide-react-native";

type LocalAIFallbackModalProps = {
  visible: boolean;
  onClose: () => void;
  onSwitchToCloud: () => void;
  errorType: "timeout" | "network" | "unavailable" | "parse_error" | null;
};

export default function LocalAIFallbackModal({
  visible,
  onClose,
  onSwitchToCloud,
  errorType,
}: LocalAIFallbackModalProps) {
  const getErrorMessage = () => {
    switch (errorType) {
      case "timeout":
        return "Le serveur IA local ne répond pas. Il met trop de temps à répondre.";
      case "network":
        return "Impossible de joindre le serveur IA local. Vérifiez votre connexion.";
      case "unavailable":
        return "Le serveur IA local est actuellement indisponible ou en maintenance.";
      case "parse_error":
        return "Le serveur IA local a retourné une réponse invalide.";
      default:
        return "Une erreur inconnue s'est produite avec l'IA locale.";
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.container}>
          <View style={styles.iconContainer}>
            {errorType === "timeout" || errorType === "unavailable" ? (
              <WifiOff size={48} color="#ef4444" />
            ) : (
              <AlertTriangle size={48} color="#f59e0b" />
            )}
          </View>

          <Text style={styles.title}>IA locale indisponible</Text>

          <Text style={styles.message}>{getErrorMessage()}</Text>

          <View style={styles.buttonContainer}>
            <Pressable
              style={[styles.button, styles.primaryButton]}
              onPress={onSwitchToCloud}
            >
              <Wifi size={20} color="#ffffff" />
              <Text style={styles.primaryButtonText}>
                Basculer vers l&apos;IA cloud
              </Text>
            </Pressable>

            <Pressable style={[styles.button, styles.secondaryButton]} onPress={onClose}>
              <Text style={styles.secondaryButtonText}>Annuler</Text>
            </Pressable>
          </View>

          <Text style={styles.info}>
            L&apos;IA cloud utilise l&apos;API Gemini et garantit une disponibilité maximale.
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  container: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 24,
    padding: 28,
    width: "100%",
    maxWidth: 400,
    alignItems: "center",
    gap: 20,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    textAlign: "center",
    letterSpacing: -0.5,
  },
  message: {
    fontSize: 15,
    color: theme.colors.text.secondary,
    textAlign: "center",
    lineHeight: 22,
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
    marginTop: 8,
  },
  button: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    gap: 10,
  },
  primaryButton: {
    backgroundColor: theme.colors.brand.primary,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#ffffff",
    letterSpacing: -0.3,
  },
  secondaryButton: {
    backgroundColor: theme.colors.bg.light,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
    letterSpacing: -0.3,
  },
  info: {
    fontSize: 12,
    color: theme.colors.text.dim,
    textAlign: "center",
    marginTop: 4,
  },
});
