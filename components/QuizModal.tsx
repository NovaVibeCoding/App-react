import {
  View,
  StyleSheet,
  Modal,
  ScrollView,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useState, useMemo } from "react";
import { Text } from "../ui/Text";
import { theme } from "../theme";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Check,
  Award,
} from "lucide-react-native";
import type { QuizResponse, QuizQuestion } from "../services/gemini.types";

type QuizModalProps = {
  visible: boolean;
  onClose: () => void;
  quiz: QuizResponse | null;
  loading: boolean;
  error: string | null;
};

export default function QuizModal({
  visible,
  onClose,
  quiz,
  loading,
  error,
}: QuizModalProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});
  const [showExplanations, setShowExplanations] = useState<Record<string, boolean>>({});

  const filteredQuestions = useMemo(() => {
    if (!quiz) return [];
    return quiz.questions;
  }, [quiz]);

  const currentQuestion = filteredQuestions[currentIndex];

  const handleAnswer = (questionId: string, answer: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
  };

  const handleReveal = (questionId: string) => {
    setShowExplanations((prev) => ({ ...prev, [questionId]: true }));
  };

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const calculateScore = () => {
    let correct = 0;
    filteredQuestions.forEach((q) => {
      const userAnswer = answers[q.id];
      if (!userAnswer) return;

      const correctAnswers = Array.isArray(q.reponses) ? q.reponses : [q.reponses];
      const userAnswers = Array.isArray(userAnswer) ? userAnswer : [userAnswer];

      if (
        correctAnswers.length === userAnswers.length &&
        correctAnswers.every((a) => userAnswers.includes(a))
      ) {
        correct++;
      }
    });
    return { correct, total: filteredQuestions.length };
  };

  const score = calculateScore();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>
              {quiz?.meta.mode === "quiz_du_jour" ? "Quiz du Jour" : "Quiz Multi-Matières"}
            </Text>
            <Text style={styles.headerSubtitle}>
              {filteredQuestions.length} questions • {score.correct}/{score.total} correct
            </Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <X size={24} color={theme.colors.text.primary} />
          </Pressable>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.brand.primary} />
            <Text style={styles.loadingText}>Génération du quiz en cours...</Text>
          </View>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={onClose} style={styles.errorButton}>
              <Text style={styles.errorButtonText}>Fermer</Text>
            </Pressable>
          </View>
        )}

        {!loading && !error && quiz && filteredQuestions.length > 0 && (
          <>
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {currentQuestion && (
                <QuestionCard
                  question={currentQuestion}
                  index={currentIndex}
                  total={filteredQuestions.length}
                  userAnswer={answers[currentQuestion.id]}
                  showExplanation={showExplanations[currentQuestion.id]}
                  onAnswer={handleAnswer}
                  onReveal={handleReveal}
                />
              )}
            </ScrollView>

            <View style={styles.navigation}>
              <Pressable
                onPress={handlePrev}
                disabled={currentIndex === 0}
                style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
              >
                <ChevronLeft
                  size={24}
                  color={
                    currentIndex === 0
                      ? theme.colors.text.secondary
                      : theme.colors.brand.primary
                  }
                />
                <Text
                  style={[
                    styles.navButtonText,
                    currentIndex === 0 && styles.navButtonTextDisabled,
                  ]}
                >
                  Précédent
                </Text>
              </Pressable>

              <Text style={styles.navIndicator}>
                {currentIndex + 1} / {filteredQuestions.length}
              </Text>

              <Pressable
                onPress={handleNext}
                disabled={currentIndex === filteredQuestions.length - 1}
                style={[
                  styles.navButton,
                  currentIndex === filteredQuestions.length - 1 &&
                    styles.navButtonDisabled,
                ]}
              >
                <Text
                  style={[
                    styles.navButtonText,
                    currentIndex === filteredQuestions.length - 1 &&
                      styles.navButtonTextDisabled,
                  ]}
                >
                  Suivant
                </Text>
                <ChevronRight
                  size={24}
                  color={
                    currentIndex === filteredQuestions.length - 1
                      ? theme.colors.text.secondary
                      : theme.colors.brand.primary
                  }
                />
              </Pressable>
            </View>
          </>
        )}


      </View>
    </Modal>
  );
}

function QuestionCard({
  question,
  index,
  total,
  userAnswer,
  showExplanation,
  onAnswer,
  onReveal,
}: {
  question: QuizQuestion;
  index: number;
  total: number;
  userAnswer?: string | string[];
  showExplanation?: boolean;
  onAnswer: (questionId: string, answer: string | string[]) => void;
  onReveal: (questionId: string) => void;
}) {
  const isCorrect = () => {
    if (!userAnswer) return false;
    const correctAnswers = Array.isArray(question.reponses)
      ? question.reponses
      : [question.reponses];
    const userAnswers = Array.isArray(userAnswer) ? userAnswer : [userAnswer];
    return (
      correctAnswers.length === userAnswers.length &&
      correctAnswers.every((a) => userAnswers.includes(a))
    );
  };

  return (
    <View style={styles.questionCard}>
      <View style={styles.questionHeader}>
        <Text style={styles.questionNumber}>
          Question {index + 1} / {total}
        </Text>
        <View style={styles.questionBadge}>
          <Text style={styles.questionBadgeText}>{question.matiere}</Text>
        </View>
      </View>

      <Text style={styles.questionText}>{question.intitule}</Text>

      <View style={styles.optionsContainer}>
        {question.propositions && question.propositions.map((option, idx) => {
          const isSelected = Array.isArray(userAnswer)
            ? userAnswer.includes(option)
            : userAnswer === option;
          const correctAnswers = Array.isArray(question.reponses)
            ? question.reponses
            : [question.reponses];
          const isCorrectOption = correctAnswers.includes(option);

          return (
            <Pressable
              key={idx}
              onPress={() => {
                if (showExplanation) return;
                onAnswer(question.id, option);
              }}
              disabled={showExplanation}
              style={[
                styles.optionButton,
                isSelected && styles.optionButtonSelected,
                showExplanation &&
                  isCorrectOption &&
                  styles.optionButtonCorrect,
                showExplanation &&
                  isSelected &&
                  !isCorrectOption &&
                  styles.optionButtonWrong,
              ]}
            >
              <Text
                style={[
                  styles.optionText,
                  isSelected && styles.optionTextSelected,
                  showExplanation &&
                    isCorrectOption &&
                    styles.optionTextCorrect,
                ]}
              >
                {option}
              </Text>
              {showExplanation && isCorrectOption && (
                <Check size={20} color="#10b981" />
              )}
            </Pressable>
          );
        })}
      </View>

      {userAnswer && !showExplanation && (
        <Pressable onPress={() => onReveal(question.id)} style={styles.revealButton}>
          <Text style={styles.revealButtonText}>Voir la correction</Text>
        </Pressable>
      )}

      {showExplanation && (
        <View
          style={[
            styles.explanationCard,
            isCorrect() ? styles.explanationCardCorrect : styles.explanationCardWrong,
          ]}
        >
          <View style={styles.explanationHeader}>
            {isCorrect() ? (
              <>
                <Award size={20} color="#10b981" />
                <Text style={styles.explanationTitle}>Correct !</Text>
              </>
            ) : (
              <>
                <X size={20} color="#ef4444" />
                <Text style={styles.explanationTitle}>Incorrect</Text>
              </>
            )}
          </View>

          {!isCorrect() && (
            <View style={styles.correctAnswerContainer}>
              <Text style={styles.correctAnswerLabel}>Réponse correcte :</Text>
              <Text style={styles.correctAnswerText}>
                {Array.isArray(question.reponses)
                  ? question.reponses.join(", ")
                  : question.reponses}
              </Text>
            </View>
          )}

          <Text style={styles.explanationText}>{question.explication}</Text>


        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg.light,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.card.light,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
    letterSpacing: -0.4,
  },
  headerSubtitle: {
    fontSize: 13,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: theme.colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: theme.colors.error,
    textAlign: "center",
  },
  errorButton: {
    backgroundColor: theme.colors.brand.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#ffffff",
  },

  content: {
    flex: 1,
    padding: 20,
  },
  questionCard: {
    backgroundColor: theme.colors.card.light,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: 16,
  },
  questionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  questionNumber: {
    fontSize: 12,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
  },
  questionBadge: {
    backgroundColor: "rgba(99, 102, 241, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  questionBadgeText: {
    fontSize: 11,
    fontWeight: "600" as const,
    color: "#6366f1",
  },
  questionText: {
    fontSize: 17,
    fontWeight: "600" as const,
    color: theme.colors.text.primary,
    lineHeight: 24,
    marginBottom: 4,
  },
  optionsContainer: {
    gap: 10,
  },
  optionButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    backgroundColor: theme.colors.bg.light,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  optionButtonSelected: {
    borderColor: "#6366f1",
    backgroundColor: "rgba(99, 102, 241, 0.08)",
  },
  optionButtonCorrect: {
    borderColor: "#10b981",
    backgroundColor: "rgba(16, 185, 129, 0.08)",
  },
  optionButtonWrong: {
    borderColor: "#ef4444",
    backgroundColor: "rgba(239, 68, 68, 0.08)",
  },
  optionText: {
    fontSize: 15,
    color: theme.colors.text.primary,
    flex: 1,
  },
  optionTextSelected: {
    fontWeight: "600" as const,
  },
  optionTextCorrect: {
    fontWeight: "600" as const,
    color: "#10b981",
  },

  revealButton: {
    backgroundColor: theme.colors.brand.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  revealButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#ffffff",
  },
  explanationCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    gap: 12,
  },
  explanationCardCorrect: {
    borderColor: "#10b981",
    backgroundColor: "rgba(16, 185, 129, 0.08)",
  },
  explanationCardWrong: {
    borderColor: "#ef4444",
    backgroundColor: "rgba(239, 68, 68, 0.08)",
  },
  explanationHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  explanationTitle: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: theme.colors.text.primary,
  },
  correctAnswerContainer: {
    gap: 4,
  },
  correctAnswerLabel: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
  },
  correctAnswerText: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: "#10b981",
  },
  explanationText: {
    fontSize: 14,
    color: theme.colors.text.primary,
    lineHeight: 20,
  },

  navigation: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.card.light,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navButtonDisabled: {
    opacity: 0.4,
  },
  navButtonText: {
    fontSize: 15,
    fontWeight: "600" as const,
    color: theme.colors.brand.primary,
  },
  navButtonTextDisabled: {
    color: theme.colors.text.secondary,
  },
  navIndicator: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: theme.colors.text.secondary,
  },

});
