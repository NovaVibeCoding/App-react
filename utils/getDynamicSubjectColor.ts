import { useSettingsStore } from "../stores/settings.store";
import { theme } from "../theme";

export function useDynamicSubjectColor(subjectLabel: string): string {
  const subjectColors = useSettingsStore((state) => state.subjectColors);
  const lower = subjectLabel.toLowerCase();

  let key: string | null = null;

  if (lower.includes("physique") || lower.includes("chimie")) key = "physics";
  else if (lower.includes("math")) key = "math";
  else if (lower.includes("anglais") || lower.includes("english")) key = "english";
  else if (lower.includes("histoire") || lower.includes("geo")) key = "history";
  else if (lower.includes("sport") || lower.includes("eps")) key = "sport";
  else if (lower.includes("philo")) key = "philosophy";
  else if (lower.includes("espagnol")) key = "spanish";
  else if (lower.includes("dnl")) key = "dnl";
  else if (lower.includes("scientifique")) key = "science";
  else if (lower.includes("intervention")) key = "intervention";

  if (!key) return theme.colors.subjects.default;

  return subjectColors[key] ?? theme.colors.subjects[key as keyof typeof theme.colors.subjects] ?? theme.colors.subjects.default;
}
