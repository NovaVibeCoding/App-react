import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import { Palette, Sparkles, ChevronRight } from "lucide-react-native";
import { useRouter, Stack } from "expo-router";

export default function Settings() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: "Paramètres",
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
            <Pressable
              style={styles.menuCard}
              onPress={() => router.push("/customization")}
            >
              <View style={styles.menuIconContainer}>
                <Palette size={28} color={theme.colors.brand.primary} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>Personnalisation</Text>
                <Text style={styles.menuDescription}>
                  Personnalisez les couleurs de vos matières
                </Text>
              </View>
              <ChevronRight size={24} color={theme.colors.text.secondary} />
            </Pressable>

            <Pressable
              style={styles.menuCard}
              onPress={() => router.push("/ai-settings")}
            >
              <View style={styles.menuIconContainer}>
                <Sparkles size={28} color={theme.colors.brand.primary} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuTitle}>IA</Text>
                <Text style={styles.menuDescription}>
                  Choisissez votre mode d&apos;intelligence artificielle
                </Text>
              </View>
              <ChevronRight size={24} color={theme.colors.text.secondary} />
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
  menuCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    flexDirection: "row" as const,
    alignItems: "center" as const,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  menuIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "rgba(94, 234, 212, 0.1)",
    alignItems: "center" as const,
    justifyContent: "center" as const,
  },
  menuContent: {
    flex: 1,
    gap: 4,
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.4,
  },
  menuDescription: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    letterSpacing: -0.2,
    lineHeight: 20,
  },
});
