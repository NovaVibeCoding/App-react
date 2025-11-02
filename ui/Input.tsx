import { TextInput, View, ViewStyle, Pressable, StyleSheet } from "react-native";
import { Text } from "./Text";
import { Eye, EyeOff } from "lucide-react-native";
import { useState } from "react";

type InputProps = {
  label?: string;
  secureTextEntry?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  style?: ViewStyle | ViewStyle[];
};

export function Input({
  label,
  secureTextEntry,
  value,
  onChangeText,
  placeholder,
  style,
}: InputProps) {
  const [isSecure, setIsSecure] = useState<boolean>(secureTextEntry ?? false);

  return (
    <View style={[{ gap: 6 }, style]}>
      {label ? (
        <Text style={styles.label}>{label}</Text>
      ) : null}
      <View style={styles.inputContainer}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          secureTextEntry={secureTextEntry ? isSecure : false}
          placeholderTextColor="#6b7280"
          style={styles.input}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setIsSecure(!isSecure)}
            style={styles.eyeButton}
          >
            {isSecure ? (
              <EyeOff size={20} color="#9ca3af" />
            ) : (
              <Eye size={20} color="#9ca3af" />
            )}
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: "#9ca3af",
    fontSize: 13,
    fontWeight: "500" as const,
    letterSpacing: -0.2,
  },
  inputContainer: {
    position: "relative" as const,
  },
  input: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    color: "#ffffff",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    paddingRight: 48,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    fontSize: 16,
    fontWeight: "500" as const,
  },
  eyeButton: {
    position: "absolute" as const,
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: "center" as const,
    alignItems: "center" as const,
    width: 40,
  },
});