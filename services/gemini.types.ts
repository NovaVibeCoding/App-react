export type QuizMode = "quiz_du_jour" | "quiz_toutes_matieres";

export type QuestionType = "qcm" | "court" | "vrai_faux" | "appariement" | "probleme" | "analyse";

export type QuizQuestion = {
  id: string;
  matiere: string;
  type: QuestionType;
  intitule: string;
  propositions: string[] | null;
  reponses: string[] | string;
  explication: string;
  difficulte: number;
  tags: string[];
};

export type QuizMeta = {
  mode: QuizMode;
  datePivot: string;
  nbQuestions: number;
};

export type QuizResponse = {
  meta: QuizMeta;
  questions: QuizQuestion[];
};

export type HelpIAMeta = {
  mode: "help_ia";
  devoirId: string;
  matiere: string;
  dateGiven: string;
};

export type HelpIAAide = {
  reformulation: string;
  plan: string[];
  checklist: string[];
  erreurs_frequentes: string[];
  astuces: string[];
  exemples_generiques: string[];
};

export type HelpIAResponse = {
  meta: HelpIAMeta;
  aide: HelpIAAide;
};

export type CourseContext = {
  matiere: string;
  notions: string[];
  chapitres: string[];
  pointsCles: string[];
  extraits: string[];
};
