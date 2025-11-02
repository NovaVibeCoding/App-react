import { useState } from "react";
import { View, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Text } from "../ui/Text";
import { usePronoteStore } from "../stores/pronote.store";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

export default function Login() {
  const [username, setU] = useState<string>("");
  const [password, setP] = useState<string>("");
  const { load, loading, error } = usePronoteStore();
  const router = useRouter();

  async function onSubmit() {
    const isMockMode = process.env.EXPO_PUBLIC_MOCK === "1";
    
    if (!isMockMode && (!username || !password)) {
      return;
    }
    
    await load({ username: username || "demo", password: password || "demo", days: 20 });
    if (!usePronoteStore.getState().error) {
      router.replace("/(tabs)/dashboard");
    }
  }



  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#ff5c7a", "#8a5cff", "#00ffd1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <View style={styles.header}>
                <Text style={styles.welcomeText}>Bienvenue la</Text>
                <Text style={styles.classText}>SCIENCE FACTOR</Text>
                <Text style={styles.appNameText}>sur Note GPT</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Connexion</Text>
                <Text style={styles.cardSubtitle}>
                  Identifiants Pronote (non stockés en clair)
                </Text>
                
                <View style={styles.form}>
                  <View>
                    <Text style={styles.inputLabel}>Identifiant</Text>
                    <Input
                      value={username}
                      onChangeText={setU}
                      placeholder="prenom.nom"
                    />
                  </View>
                  
                  <View>
                    <Text style={styles.inputLabel}>Mot de passe</Text>
                    <Input
                      value={password}
                      onChangeText={setP}
                      placeholder="••••••••"
                      secureTextEntry={true}
                    />
                  </View>

                  <Button
                    title={loading ? "Connexion…" : "Se connecter"}
                    onPress={onSubmit}
                    loading={loading}
                    style={styles.submitButton}
                  />

                  {error ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>
                        Identifiants incorrects. Veuillez réessayer.
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    overflow: 'hidden' as const,
  },
  gradient: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  content: {
    gap: 48,
  },
  header: {
    alignItems: "center",
    gap: 2,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  classText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  appNameText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: "rgba(30, 30, 30, 0.9)",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: "400" as const,
    color: "#9ca3af",
    letterSpacing: -0.2,
    marginBottom: 24,
  },
  form: {
    gap: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#9ca3af",
    letterSpacing: -0.2,
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 8,
  },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  errorText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#ef4444",
    textAlign: "center" as const,
    letterSpacing: -0.2,
  },
});
import { useState } from "react";
import { View, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Text } from "../ui/Text";
import { usePronoteStore } from "../stores/pronote.store";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

export default function Login() {
  const [username, setU] = useState<string>("");
  const [password, setP] = useState<string>("");
  const { load, loading, error } = usePronoteStore();
  const router = useRouter();

  async function onSubmit() {
    const isMockMode = process.env.EXPO_PUBLIC_MOCK === "1";
    
    if (!isMockMode && (!username || !password)) {
      return;
    }
    
    await load({ username: username || "demo", password: password || "demo", days: 20 });
    if (!usePronoteStore.getState().error) {
      router.replace("/(tabs)/dashboard");
    }
  }



  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#ff5c7a", "#8a5cff", "#00ffd1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <View style={styles.header}>
                <Text style={styles.welcomeText}>Bienvenue la</Text>
                <Text style={styles.classText}>SCIENCE FACTOR</Text>
                <Text style={styles.appNameText}>sur Note GPT</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Connexion</Text>
                <Text style={styles.cardSubtitle}>
                  Identifiants Pronote (non stockés en clair)
                </Text>
                
                <View style={styles.form}>
                  <View>
                    <Text style={styles.inputLabel}>Identifiant</Text>
                    <Input
                      value={username}
                      onChangeText={setU}
                      placeholder="prenom.nom"
                    />
                  </View>
                  
                  <View>
                    <Text style={styles.inputLabel}>Mot de passe</Text>
                    <Input
                      value={password}
                      onChangeText={setP}
                      placeholder="••••••••"
                      secureTextEntry={true}
                    />
                  </View>

                  <Button
                    title={loading ? "Connexion…" : "Se connecter"}
                    onPress={onSubmit}
                    loading={loading}
                    style={styles.submitButton}
                  />

                  {error ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>
                        Identifiants incorrects. Veuillez réessayer.
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    overflow: 'hidden' as const,
  },
  gradient: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  content: {
    gap: 48,
  },
  header: {
    alignItems: "center",
    gap: 2,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  classText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  appNameText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: "rgba(30, 30, 30, 0.9)",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: "400" as const,
    color: "#9ca3af",
    letterSpacing: -0.2,
    marginBottom: 24,
  },
  form: {
    gap: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#9ca3af",
    letterSpacing: -0.2,
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 8,
  },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  errorText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#ef4444",
    textAlign: "center" as const,
    letterSpacing: -0.2,
  },
});
import { useState } from "react";
import { View, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Text } from "../ui/Text";
import { usePronoteStore } from "../stores/pronote.store";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

export default function Login() {
  const [username, setU] = useState<string>("");
  const [password, setP] = useState<string>("");
  const { load, loading, error } = usePronoteStore();
  const router = useRouter();

  async function onSubmit() {
    const isMockMode = process.env.EXPO_PUBLIC_MOCK === "1";
    
    if (!isMockMode && (!username || !password)) {
      return;
    }
    
    await load({ username: username || "demo", password: password || "demo", days: 20 });
    if (!usePronoteStore.getState().error) {
      router.replace("/(tabs)/dashboard");
    }
  }



  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#ff5c7a", "#8a5cff", "#00ffd1"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              <View style={styles.header}>
                <Text style={styles.welcomeText}>Bienvenue la</Text>
                <Text style={styles.classText}>SCIENCE FACTOR</Text>
                <Text style={styles.appNameText}>sur Note GPT</Text>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Connexion</Text>
                <Text style={styles.cardSubtitle}>
                  Identifiants Pronote (non stockés en clair)
                </Text>
                
                <View style={styles.form}>
                  <View>
                    <Text style={styles.inputLabel}>Identifiant</Text>
                    <Input
                      value={username}
                      onChangeText={setU}
                      placeholder="prenom.nom"
                    />
                  </View>
                  
                  <View>
                    <Text style={styles.inputLabel}>Mot de passe</Text>
                    <Input
                      value={password}
                      onChangeText={setP}
                      placeholder="••••••••"
                      secureTextEntry={true}
                    />
                  </View>

                  <Button
                    title={loading ? "Connexion…" : "Se connecter"}
                    onPress={onSubmit}
                    loading={loading}
                    style={styles.submitButton}
                  />

                  {error ? (
                    <View style={styles.errorContainer}>
                      <Text style={styles.errorText}>
                        Identifiants incorrects. Veuillez réessayer.
                      </Text>
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    overflow: 'hidden' as const,
  },
  gradient: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  content: {
    gap: 48,
  },
  header: {
    alignItems: "center",
    gap: 2,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  classText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  appNameText: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  card: {
    backgroundColor: "rgba(30, 30, 30, 0.9)",
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 10,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#ffffff",
    letterSpacing: -0.4,
    marginBottom: 6,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: "400" as const,
    color: "#9ca3af",
    letterSpacing: -0.2,
    marginBottom: 24,
  },
  form: {
    gap: 20,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "500" as const,
    color: "#9ca3af",
    letterSpacing: -0.2,
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 8,
  },
  errorContainer: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.3)",
  },
  errorText: {
    fontSize: 14,
    fontWeight: "500" as const,
    color: "#ef4444",
    textAlign: "center" as const,
    letterSpacing: -0.2,
  },
});
