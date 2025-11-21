import type { Lesson, Homework } from "./pronote.types";
import type { QuizResponse, HelpIAResponse } from "./gemini.types";
import {
  findNextTeachingDay,
  groupBySubject,
  buildContextJSON,
} from "./gemini.api";

const LOCAL_AI_BASE_URL = "https://notegpt.lucarnepro.fr";
const HEALTH_TIMEOUT = 3000;
const CHAT_TIMEOUT = 100000;

export type LocalAIStatus = "available" | "unavailable" | "checking";

const SYSTEM_PROMPT = `Tu es un assistant pédagogique niveau Terminale.
Tu priorises le contexte réel fourni (cours/devoirs).
Si le contexte est insuffisant, tu complètes strictement avec le programme officiel de Terminale des matières concernées (pas d'invention hors programme).
Pour les Quiz, tu retournes strictement du JSON valide conforme au schéma fourni.
Pour Help IA, tu fournis un plan d'aide méthodologique et des conseils concrets, sans résoudre intégralement le devoir.`;

export class LocalAIError extends Error {
  constructor(
    message: string,
    public code: "timeout" | "network" | "unavailable" | "parse_error"
  ) {
    super(message);
    this.name = "LocalAIError";
  }
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new LocalAIError(
        `Request timeout after ${timeoutMs}ms`,
        "timeout"
      );
    }
    throw new LocalAIError("Network error", "network");
  }
}

export async function pingLocalAI(): Promise<boolean> {
  console.log("[Local AI] Pinging health endpoint...");

  try {
    const response = await fetchWithTimeout(
      `${LOCAL_AI_BASE_URL}/health`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      },
      HEALTH_TIMEOUT
    );

    if (!response.ok) {
      console.error("[Local AI] Health check failed with status:", response.status);
      return false;
    }

    const data = await response.json();
    console.log("[Local AI] Health check response:", data);

    return data.status === "ok";
  } catch (error: any) {
    console.error("[Local AI] Health check failed:", error.message);
    return false;
  }
}

async function callLocalAI({ prompt }: { prompt: string }): Promise<any> {
  console.log("[Local AI] Starting API call...");

  try {
    const response = await fetchWithTimeout(
      `${LOCAL_AI_BASE_URL}/chat`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          prompt: `${SYSTEM_PROMPT}\n\n${prompt}`,
        }),
      },
      CHAT_TIMEOUT
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[Local AI] API error:", response.status, errorText);

      if (response.status === 500 || response.status === 502 || response.status === 504) {
        throw new LocalAIError(
          "Local AI server error",
          "unavailable"
        );
      }

      throw new LocalAIError(
        `Local AI API error: ${response.status}`,
        "network"
      );
    }

    const data = await response.json();
    console.log("[Local AI] Response received");

    if (!data.response) {
      throw new LocalAIError(
        "Invalid response format from local AI",
        "parse_error"
      );
    }

    const textContent = data.response;

    const jsonMatch =
      textContent.match(/```json\s*([\s\S]*?)\s*```/) ||
      textContent.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      try {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        console.log("[Local AI] JSON parsed successfully");
        return parsed;
      } catch {
        console.error("[Local AI] JSON match parse failed");
      }
    }

    try {
      const parsed = JSON.parse(textContent);
      console.log("[Local AI] Direct JSON parse successful");
      return parsed;
    } catch {
      console.error(
        "[Local AI] Failed to parse JSON. First 200 chars:",
        textContent.substring(0, 200)
      );
      throw new LocalAIError(
        "Could not extract valid JSON from Local AI response",
        "parse_error"
      );
    }
  } catch (error: any) {
    if (error instanceof LocalAIError) {
      throw error;
    }

    const errorMsg = String(error?.message || error || "Unknown error occurred").substring(0, 500);
    console.error("[Local AI] Unexpected error:", errorMsg);
    throw new LocalAIError(
      errorMsg,
      "network"
    );
  }
}

export async function generateQuizDuJourLocal(
  lessons: Lesson[]
): Promise<QuizResponse> {
  console.log("[Local AI Quiz du Jour] Starting generation...");

  const nextDate = findNextTeachingDay(lessons);
  if (!nextDate) {
    throw new Error("Aucune journée de cours future trouvée");
  }

  console.log("[Local AI Quiz du Jour] Next teaching day:", nextDate);

  const futureDayCourses = lessons.filter(
    (l) => l.date === nextDate && !l.canceled
  );

  const pastLessons = lessons.filter(
    (l) => !l.canceled && l.date < nextDate && l.content?.description
  );

  const grouped = groupBySubject(pastLessons);
  const context = buildContextJSON(grouped);

  const futureSubjects = futureDayCourses
    .map((l) => l.subjectLabel)
    .join(", ");
  const contextStr = JSON.stringify(context, null, 2);

  const prompt = `Contexte des cours précédents:
${contextStr}

Prochaine journée de cours (${nextDate}):
Matières: ${futureSubjects}

Exigences:
- Génère EXACTEMENT 5 questions de type QCM uniquement.
- Base-toi sur les informations des cours précédents pour créer des questions sur les matières de la prochaine journée.
- Chaque question QCM: intitule (string), type "qcm", propositions (array de 4 strings), reponses (array avec 1 string - la bonne réponse), explication (string), matiere (string), difficulte (1-5), tags (array de strings), id (string unique).
- Si contexte insuffisant, complète avec le programme de Terminale pour ces matières.
- Retourne STRICTEMENT du JSON conforme au schéma suivant:

{
  "meta": {
    "mode": "quiz_du_jour",
    "datePivot": "${nextDate}",
    "nbQuestions": 5
  },
  "questions": [
    {
      "id": "unique-id",
      "matiere": "Mathématiques",
      "type": "qcm",
      "intitule": "Question text",
      "propositions": ["A", "B", "C", "D"],
      "reponses": ["A"],
      "explication": "Explanation",
      "difficulte": 3,
      "tags": ["tag1", "tag2"]
    }
  ]
}

Réponds uniquement avec le JSON, sans texte supplémentaire.`;

  const result = await callLocalAI({ prompt });
  console.log(
    "[Local AI Quiz du Jour] Generated",
    result.meta?.nbQuestions,
    "questions"
  );
  return result;
}

export async function generateQuizToutesLocal(
  lessons: Lesson[]
): Promise<QuizResponse> {
  console.log("[Local AI Quiz Toutes Matières] Starting generation...");

  const allPastLessons = lessons.filter(
    (l) => !l.canceled && l.content?.description
  );

  const grouped = groupBySubject(allPastLessons);
  const context = buildContextJSON(grouped);

  const today = new Date().toISOString().split("T")[0];
  const contextStr = JSON.stringify(context, null, 2);

  const prompt = `Contexte de tous les cours disponibles groupé par matière:
${contextStr}

Exigences:
- Génère EXACTEMENT 5 questions de type QCM uniquement.
- Répartition équilibrée entre les matières présentes (compléter via programme Terminale si besoin).
- Chaque question QCM: intitule (string), type "qcm", propositions (array de 4 strings), reponses (array avec 1 string - la bonne réponse), explication (string), matiere (string), difficulte (1-5), tags (array de strings), id (string unique).
- Retourne STRICTEMENT du JSON conforme au schéma suivant:

{
  "meta": {
    "mode": "quiz_toutes_matieres",
    "datePivot": "${today}",
    "nbQuestions": 5
  },
  "questions": [
    {
      "id": "unique-id",
      "matiere": "Mathématiques",
      "type": "qcm",
      "intitule": "Question text",
      "propositions": ["A", "B", "C", "D"],
      "reponses": ["A"],
      "explication": "Explanation",
      "difficulte": 3,
      "tags": ["tag1", "tag2"]
    }
  ]
}

Réponds uniquement avec le JSON, sans texte supplémentaire.`;

  const result = await callLocalAI({ prompt });
  console.log(
    "[Local AI Quiz Toutes Matières] Generated",
    result.meta?.nbQuestions,
    "questions"
  );
  return result;
}

export async function generateHelpIALocal(
  homework: Homework
): Promise<HelpIAResponse> {
  console.log("[Local AI Help IA] Starting generation for homework:", homework.id);

  const homeworkJSON = JSON.stringify(
    {
      id: homework.id,
      given: homework.given,
      subjectId: homework.subjectId,
      subjectLabel: homework.subjectLabel,
      title: homework.title,
      description: homework.description,
      done: homework.done,
    },
    null,
    2
  );

  const prompt = `Devoir:
${homeworkJSON}

Objectif:
- Aide méthodologique et conseils pratiques SANS faire le devoir à ma place.

Exigences:
- Adapter l'aide à la matière et au type d'énoncé.
- Inclure: 
  1) Comprendre la consigne (reformulation + livrables attendus)
  2) Méthodologie pas-à-pas (checklist exploitable)
  3) Erreurs fréquentes à éviter
  4) Astuces & tips (mémoire, gestion du temps, vérifications)
  5) Micro-exemples génériques d'amorçage (sans solutionner le devoir exact)
- Si le devoir est vague (ex: "Leçon du jour"): proposer protocole d'apprentissage efficace (flashcards, recall actif, Feynman, quiz maison de 5 items, planning 25-5).
- Si "correction n°…" / "C4 + correction 33 (Physique-Chimie)": protocole de relecture active, journal d'erreurs, re-résolution ciblée, unités et ordres de grandeur.
- Si "Exercice n°X p.Y": stratégie résolution (donnés/à trouver, schéma, équations candidates, cas test), puis checklist de validation.
- Si "Préparer un discours…": plan rhétorique, structure en 5 parties, ethos-pathos-logos, accroche et chute, critères d'évaluation.
- Réponse au format:
{
  "meta": {
    "mode": "help_ia",
    "devoirId": "${homework.id}",
    "matiere": "${homework.subjectLabel}",
    "dateGiven": "${homework.given || "unknown"}"
  },
  "aide": {
    "reformulation": "...",
    "plan": ["Étape 1 ...", "Étape 2 ..."],
    "checklist": ["..."],
    "erreurs_frequentes": ["..."],
    "astuces": ["..."],
    "exemples_generiques": ["..."]
  }
}

Réponds uniquement avec le JSON, sans texte supplémentaire.`;

  const result = await callLocalAI({ prompt });
  console.log("[Local AI Help IA] Help generated for homework:", homework.id);
  return result;
}
