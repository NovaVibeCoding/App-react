import type { Lesson, Homework } from "./pronote.types";
import type { QuizResponse, HelpIAResponse, CourseContext } from "./gemini.types";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY || "";
const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent";

const SYSTEM_PROMPT = `Tu es un assistant pédagogique niveau Terminale.
Tu priorises le contexte réel fourni (cours/devoirs).
Si le contexte est insuffisant, tu complètes strictement avec le programme officiel de Terminale des matières concernées (pas d'invention hors programme).
Pour les Quiz, tu retournes strictement du JSON valide conforme au schéma fourni.
Pour Help IA, tu fournis un plan d'aide méthodologique et des conseils concrets, sans résoudre intégralement le devoir.`;

export function findNextTeachingDay(lessons: Lesson[]): string | null {
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  const futureLessons = lessons.filter((lesson) => {
    if (lesson.canceled) return false;
    
    if (lesson.date > todayStr) return true;
    
    if (lesson.date === todayStr) {
      const [hours, minutes] = lesson.start.split(":").map(Number);
      const lessonTime = hours * 60 + minutes;
      return lessonTime > currentTime;
    }
    
    return false;
  });
  
  if (futureLessons.length === 0) return null;
  
  const sortedFuture = futureLessons.sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    return a.start.localeCompare(b.start);
  });
  
  return sortedFuture[0].date;
}

export function getCoursesWindow(lessons: Lesson[], days: number = 14): Lesson[] {
  const now = new Date();
  const startDate = new Date(now);
  startDate.setDate(startDate.getDate() - days);
  const startDateStr = startDate.toISOString().split("T")[0];
  
  return lessons.filter(
    (lesson) => !lesson.canceled && lesson.date >= startDateStr
  );
}

export function groupBySubject(lessons: Lesson[]): Record<string, Lesson[]> {
  const grouped: Record<string, Lesson[]> = {};
  
  lessons.forEach((lesson) => {
    const subject = lesson.subjectLabel;
    if (!grouped[subject]) {
      grouped[subject] = [];
    }
    grouped[subject].push(lesson);
  });
  
  return grouped;
}

export function buildContextJSON(grouped: Record<string, Lesson[]>): CourseContext[] {
  return Object.entries(grouped).map(([matiere, lessons]) => {
    const notions = new Set<string>();
    const chapitres = new Set<string>();
    const pointsCles = new Set<string>();
    const extraits: string[] = [];
    
    lessons.forEach((lesson) => {
      if (lesson.content?.title) {
        chapitres.add(lesson.content.title);
      }
      if (lesson.content?.description) {
        notions.add(lesson.content.description);
        extraits.push(lesson.content.description);
      }
    });
    
    return {
      matiere,
      notions: Array.from(notions),
      chapitres: Array.from(chapitres),
      pointsCles: Array.from(pointsCles),
      extraits,
    };
  });
}

async function callGemini({ prompt }: { prompt: string }): Promise<any> {
  console.log("[Gemini] Starting API call...");
  
  const maxRetries = 3;
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await fetch(`${GEMINI_ENDPOINT}?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `${SYSTEM_PROMPT}\n\n${prompt}`,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.5,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 8192,
          },
        }),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error("[Gemini] API error:", response.status, errorText);
        throw new Error(`Gemini API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("[Gemini] Response received");
      
      const textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textContent) {
        throw new Error("No text content in Gemini response");
      }
      
      const jsonMatch = textContent.match(/```json\s*([\s\S]*?)\s*```/) || 
                       textContent.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const jsonStr = jsonMatch[1] || jsonMatch[0];
        const parsed = JSON.parse(jsonStr);
        console.log("[Gemini] JSON parsed successfully");
        return parsed;
      }
      
      try {
        const parsed = JSON.parse(textContent);
        console.log("[Gemini] Direct JSON parse successful");
        return parsed;
      } catch {
        console.error("[Gemini] Failed to parse JSON:", textContent.substring(0, 200));
        throw new Error("Could not extract valid JSON from Gemini response");
      }
    } catch (error: any) {
      lastError = error;
      console.error(`[Gemini] Attempt ${attempt + 1}/${maxRetries} failed:`, error.message);
      
      if (attempt < maxRetries - 1) {
        const waitTime = Math.pow(2, attempt) * 1000;
        console.log(`[Gemini] Retrying in ${waitTime}ms...`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
    }
  }
  
  throw lastError || new Error("Gemini API call failed after retries");
}

export async function generateQuizDuJour(lessons: Lesson[]): Promise<QuizResponse> {
  console.log("[Quiz du Jour] Starting generation...");
  
  const nextDate = findNextTeachingDay(lessons);
  if (!nextDate) {
    throw new Error("Aucune journée de cours future trouvée");
  }
  
  console.log("[Quiz du Jour] Next teaching day:", nextDate);
  
  const futureDayCourses = lessons.filter((l) => l.date === nextDate && !l.canceled);
  
  const pastLessons = lessons.filter(
    (l) => !l.canceled && l.date < nextDate && l.content?.description
  );
  
  const grouped = groupBySubject(pastLessons);
  const context = buildContextJSON(grouped);
  
  const futureSubjects = futureDayCourses.map(l => l.subjectLabel).join(", ");
  const contextStr = JSON.stringify(context, null, 2);
  
  const prompt = `Contexte des cours précédents:
${contextStr}

Prochaine journée de cours (${nextDate}):
Matières: ${futureSubjects}

Exigences:
- Génère EXACTEMENT 10 questions de type QCM uniquement.
- Base-toi sur les informations des cours précédents pour créer des questions sur les matières de la prochaine journée.
- Chaque question QCM: intitule (string), type "qcm", propositions (array de 4 strings), reponses (array avec 1 string - la bonne réponse), explication (string), matiere (string), difficulte (1-5), tags (array de strings), id (string unique).
- Si contexte insuffisant, complète avec le programme de Terminale pour ces matières.
- Retourne STRICTEMENT du JSON conforme au schéma suivant:

{
  "meta": {
    "mode": "quiz_du_jour",
    "datePivot": "${nextDate}",
    "nbQuestions": 10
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
  
  const result = await callGemini({ prompt });
  console.log("[Quiz du Jour] Generated", result.meta?.nbQuestions, "questions");
  return result;
}

export async function generateQuizToutes(lessons: Lesson[]): Promise<QuizResponse> {
  console.log("[Quiz Toutes Matières] Starting generation...");
  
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
- Génère EXACTEMENT 10 questions de type QCM uniquement.
- Répartition équilibrée entre les matières présentes (compléter via programme Terminale si besoin).
- Chaque question QCM: intitule (string), type "qcm", propositions (array de 4 strings), reponses (array avec 1 string - la bonne réponse), explication (string), matiere (string), difficulte (1-5), tags (array de strings), id (string unique).
- Retourne STRICTEMENT du JSON conforme au schéma suivant:

{
  "meta": {
    "mode": "quiz_toutes_matieres",
    "datePivot": "${today}",
    "nbQuestions": 10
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
  
  const result = await callGemini({ prompt });
  console.log("[Quiz Toutes Matières] Generated", result.meta?.nbQuestions, "questions");
  return result;
}

export async function generateHelpIA(homework: Homework): Promise<HelpIAResponse> {
  console.log("[Help IA] Starting generation for homework:", homework.id);
  
  const homeworkJSON = JSON.stringify({
    id: homework.id,
    given: homework.given,
    subjectId: homework.subjectId,
    subjectLabel: homework.subjectLabel,
    title: homework.title,
    description: homework.description,
    done: homework.done,
  }, null, 2);
  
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
  
  const result = await callGemini({ prompt });
  console.log("[Help IA] Help generated for homework:", homework.id);
  return result;
}