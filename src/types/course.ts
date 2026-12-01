export type LangCode =
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'ar'
  | 'hi'
  | 'ru'
  | 'zh'
  | 'ja';

export type SituationId =
  | 'job-interview'
  | 'travel-trips'
  | 'friends-social'
  | 'work-office'
  | 'phone-support'
  | 'doctor-pharmacy'
  | 'living-abroad'
  | 'oral-exams';

export interface PhraseItem {
  id: string;
  english: string;
  pronunciationTip: string;
  usageContext: string;
  registerTag: string;
}

export interface VocabItem {
  term: string;
  meaning: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface LessonData {
  id: string;
  number: 1 | 2 | 3;
  title: string;
  focus: string;
  register: string;
  toneTip: string;
  youtubeQuery: string;
  phrases: PhraseItem[];
  vocabulary: VocabItem[];
  quiz: QuizQuestion[];
}

export interface SituationData {
  id: SituationId;
  order: number;
  urgencyLabel: string;
  title: string;
  subtitle: string;
  registerOverview: string;
  youtubeModuleQuery: string;
  lessons: [LessonData, LessonData, LessonData];
}

export interface UserProgressState {
  lang: LangCode;
  activeSituationId: SituationId;
  activeLessonId: string;
  completedLessons: string[];
  masteredPhrases: string[];
  quizAnswers: Record<string, Record<string, number>>; // lessonId -> { questionId: selectedIndex }
  customYoutubeIds: Record<string, string>; // lessonId -> 11-char YouTube ID
  notes: Record<string, string>; // lessonId -> personal notes
}

export interface SharedHashPayload {
  v: 1;
  l: LangCode;
  s: SituationId;
  ls: string;
  c: string[]; // completed lesson IDs
}

export interface LocalizedSituationMeta {
  title: string;
  urgencyLabel: string;
  subtitle: string;
}

export interface EditorialFaqItem {
  q: string;
  a: string;
}

export interface EditorialGuideSection {
  title: string;
  body: string;
}

export interface TranslationBundle {
  code: LangCode;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  seoTitle: string;
  seoDescription: string;
  brandSubtitle: string;
  navScenarios: string;
  navWorkspace: string;
  navGuide: string;
  navFaq: string;
  heroTitle: string;
  heroDescription: string;
  urgencyHeading: string;
  allSituationsLabel: string;
  progressCourseLabel: string;
  lessonsUnit: string;
  masteredUnit: string;
  quizScoreUnit: string;
  situationProgressLabel: string;
  registerLabel: string;
  toneCueLabel: string;
  youtubeModuleButton: string;
  youtubeLessonButton: string;
  youtubeEmbedHeading: string;
  youtubeEmbedPlaceholder: string;
  youtubeEmbedApply: string;
  youtubeEmbedClear: string;
  youtubeEmbedHint: string;
  youtubeEmbedError: string;
  phrasesHeading: string;
  speakButton: string;
  speechUnavailable: string;
  copyButton: string;
  copiedLabel: string;
  masteredButton: string;
  masteredDoneButton: string;
  vocabHeading: string;
  selfTestHeading: string;
  selfTestReset: string;
  correctLabel: string;
  tryAgainLabel: string;
  notesHeading: string;
  notesPlaceholder: string;
  markCompletedButton: string;
  completedDoneButton: string;
  shareWhatsAppButton: string;
  copyShareLinkButton: string;
  shareLinkCopied: string;
  exportJsonButton: string;
  importJsonButton: string;
  importSuccess: string;
  importError: string;
  printStudySheetButton: string;
  resetProgressButton: string;
  svgCaption: string;
  svgStep1Title: string;
  svgStep1Sub: string;
  svgStep2Title: string;
  svgStep2Sub: string;
  svgStep3Title: string;
  svgStep3Sub: string;
  affiliateHeading: string;
  affiliateSubheading: string;
  affiliateCta: string;
  affiliatePricePrefix: string;
  affiliateDisclosure: string;
  transparentNotice: string;
  editorialHeading: string;
  editorialIntro: string;
  editorialSections: EditorialGuideSection[];
  faqHeading: string;
  faqs: EditorialFaqItem[];
  footerNote: string;
  situationsMeta: Record<SituationId, LocalizedSituationMeta>;
}
