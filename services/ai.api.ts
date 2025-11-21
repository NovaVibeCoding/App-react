import type { Lesson, Homework } from "./pronote.types";
import type { QuizResponse, HelpIAResponse } from "./gemini.types";
import {
  generateQuizDuJour as generateQuizDuJourCloud,
  generateQuizToutes as generateQuizToutesCloud,
  generateHelpIA as generateHelpIACloud,
} from "./gemini.api";
import {
  generateQuizDuJourLocal,
  generateQuizToutesLocal,
  generateHelpIALocal,
  pingLocalAI,
  LocalAIError,
} from "./local-ai.api";
import { useSettingsStore } from "../stores/settings.store";

export type AIErrorType =
  | "timeout"
  | "network"
  | "unavailable"
  | "parse_error"
  | null;

export class AIGenerationError extends Error {
  constructor(
    message: string,
    public errorType: AIErrorType,
    public shouldFallback: boolean = false
  ) {
    super(message);
    this.name = "AIGenerationError";
  }
}

async function withAIMode<T>(
  cloudFn: () => Promise<T>,
  localFn: () => Promise<T>
): Promise<{ data: T; usedLocal: boolean; errorType: AIErrorType }> {
  const aiMode = useSettingsStore.getState().aiMode;

  console.log("[AI Service] Using AI mode:", aiMode);

  if (aiMode === "cloud") {
    try {
      const data = await cloudFn();
      return { data, usedLocal: false, errorType: null };
    } catch (error: any) {
      console.error("[AI Service] Cloud AI error:", error);
      throw new AIGenerationError(
        error.message || "Erreur avec l'IA cloud",
        "network",
        false
      );
    }
  }

  console.log("[AI Service] Checking local AI availability...");
  const isAvailable = await pingLocalAI();

  if (!isAvailable) {
    console.log("[AI Service] Local AI unavailable, suggesting fallback");
    throw new AIGenerationError(
      "IA locale indisponible — serveur introuvable",
      "unavailable",
      true
    );
  }

  try {
    console.log("[AI Service] Using local AI...");
    const data = await localFn();
    return { data, usedLocal: true, errorType: null };
  } catch (error: any) {
    console.error("[AI Service] Local AI error:", error);

    if (error instanceof LocalAIError) {
      throw new AIGenerationError(
        error.message,
        error.code,
        true
      );
    }

    throw new AIGenerationError(
      error.message || "Erreur avec l'IA locale",
      "network",
      true
    );
  }
}

export async function generateQuizDuJour(
  lessons: Lesson[]
): Promise<{ data: QuizResponse; usedLocal: boolean; errorType: AIErrorType }> {
  return withAIMode(
    () => generateQuizDuJourCloud(lessons),
    () => generateQuizDuJourLocal(lessons)
  );
}

export async function generateQuizToutes(
  lessons: Lesson[]
): Promise<{ data: QuizResponse; usedLocal: boolean; errorType: AIErrorType }> {
  return withAIMode(
    () => generateQuizToutesCloud(lessons),
    () => generateQuizToutesLocal(lessons)
  );
}

export async function generateHelpIA(
  homework: Homework
): Promise<{ data: HelpIAResponse; usedLocal: boolean; errorType: AIErrorType }> {
  return withAIMode(
    () => generateHelpIACloud(homework),
    () => generateHelpIALocal(homework)
  );
}

export async function fallbackToCloud(): Promise<void> {
  console.log("[AI Service] Falling back to cloud AI");
  await useSettingsStore.getState().setAIMode("cloud");
}
