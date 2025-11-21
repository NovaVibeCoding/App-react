import React from "react";
import { View, StyleSheet, ActivityIndicator, Animated } from "react-native";
import { Text } from "../ui/Text";
import { WifiOff } from "lucide-react-native";
import { usePronoteStore } from "../stores/pronote.store";

export function ReconnectionBadge() {
  const { reconnecting, dataSource } = usePronoteStore();
  const [fadeAnim] = React.useState(new Animated.Value(0));

  React.useEffect(() => {
    if (reconnecting) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [reconnecting, fadeAnim]);

  const showOffline = dataSource === "cache" && !reconnecting;

  if (!reconnecting && !showOffline) {
    return null;
  }

  return (
    <Animated.View 
      style={[
        styles.container,
        { opacity: fadeAnim }
      ]}
      aria-live="polite"
      accessible
      accessibilityLabel={reconnecting ? "Reconnexion en cours" : "Mode hors ligne"}
    >
      <View style={styles.badge}>
        {reconnecting ? (
          <>
            <ActivityIndicator size="small" color="#ffffff" />
            <Text style={styles.text}>Reconnexion…</Text>
          </>
        ) : (
          <>
            <WifiOff size={14} color="#ffffff" />
            <Text style={styles.text}>Hors ligne</Text>
          </>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute' as const,
    top: 50,
    right: 16,
    zIndex: 1000,
  },
  badge: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  text: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: '#ffffff',
    letterSpacing: -0.2,
  },
});