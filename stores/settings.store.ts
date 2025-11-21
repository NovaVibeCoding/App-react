import { create } from "zustand";
import { combine } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SETTINGS_KEY = "app.settings";

export type SubjectColors = Record<string, string>;

export type AIMode = "cloud" | "local";

interface SettingsState {
  subjectColors: SubjectColors;
  aiMode: AIMode;
  loaded: boolean;
}

const DEFAULT_COLORS: SubjectColors = {
  physics: "#9333ea",
  math: "#dc2626",
  english: "#65a30d",
  history: "#0891b2",
  sport: "#ea580c",
  philosophy: "#0d9488",
  intervention: "#2563eb",
  spanish: "#f59e0b",
  dnl: "#6366f1",
  science: "#10b981",
  default: "#6b7280",
};

export const useSettingsStore = create(
  combine(
    {
      subjectColors: DEFAULT_COLORS as SubjectColors,
      aiMode: "cloud" as AIMode,
      loaded: false,
    },
    (set, get) => ({
      loadSettings: async () => {
        try {
          const settingsStr = await AsyncStorage.getItem(SETTINGS_KEY);
          if (settingsStr) {
            const settings: SettingsState = JSON.parse(settingsStr);
            set({ 
              subjectColors: settings.subjectColors ?? DEFAULT_COLORS,
              aiMode: settings.aiMode ?? "cloud",
              loaded: true,
            });
          } else {
            set({ loaded: true });
          }
        } catch (e) {
          console.error("Failed to load settings:", e);
          set({ loaded: true });
        }
      },
      saveSettings: async () => {
        try {
          const state = get();
          await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify({
            subjectColors: state.subjectColors,
            aiMode: state.aiMode,
            loaded: true,
          }));
        } catch (e) {
          console.error("Failed to save settings:", e);
        }
      },
      setSubjectColor: async (subject: string, color: string) => {
        set((state) => ({
          subjectColors: {
            ...state.subjectColors,
            [subject]: color,
          },
        }));
        await get().saveSettings();
      },
      setAIMode: async (mode: AIMode) => {
        set({ aiMode: mode });
        await get().saveSettings();
      },
      resetToDefaults: async () => {
        set({ subjectColors: DEFAULT_COLORS, aiMode: "cloud" });
        await get().saveSettings();
      },
      getSubjectColor: (subject: string): string => {
        const state = get();
        return state.subjectColors[subject] ?? state.subjectColors.default ?? "#6b7280";
      },
    })
  )
);
