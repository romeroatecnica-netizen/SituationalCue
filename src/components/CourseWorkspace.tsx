import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Play,
  Printer,
  RotateCcw,
  Share2,
  Trash2,
  Upload,
  Volume2,
  Youtube,
} from 'lucide-react';
import { CURRICULUM } from '../data/curriculum';
import type {
  SituationData,
  SituationId,
  TranslationBundle,
  UserProgressState,
} from '../types/course';
import {
  buildCanonicalShareUrl,
  buildWhatsAppShareUrl,
  buildYoutubeSearchUrl,
  extractYoutubeId,
  sanitizeState,
  speakEnglishPhrase,
} from '../utils/storage';

interface CourseWorkspaceProps {
  t: TranslationBundle;
  state: UserProgressState;
  onUpdateState: (updater: (prev: UserProgressState) => UserProgressState) => void;
  onResetAll: () => void;
}

export function CourseWorkspace({
  t,
  state,
  onUpdateState,
  onResetAll,
}: CourseWorkspaceProps) {
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | SituationId>('all');
  const [copiedPhraseId, setCopiedPhraseId] = useState<string | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const [ytInput, setYtInput] = useState<string>('');
  const [ytError, setYtError] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const workspaceRef = useRef<HTMLElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeSituation: SituationData =
    CURRICULUM.find((s) => s.id === state.activeSituationId) ?? CURRICULUM[0];

  const activeLesson =
    activeSituation.lessons.find((l) => l.id === state.activeLessonId) ??
    activeSituation.lessons[0];

  const completedSet = new Set(state.completedLessons);
  const masteredSet = new Set(state.masteredPhrases);

  const situationCompletedCount = activeSituation.lessons.filter((l) =>
    completedSet.has(l.id)
  ).length;
  const situationPercent = Math.round(
    (situationCompletedCount / activeSituation.lessons.length) * 100
  );

  const activeCustomYtId = state.customYoutubeIds[activeLesson.id] || '';
  const activeQuizAnswers = state.quizAnswers[activeLesson.id] || {};
  const quizCorrectCount = activeLesson.quiz.reduce((acc, q) => {
    return acc + (activeQuizAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);
  const quizAnsweredCount = Object.keys(activeQuizAnswers).length;

  const isLessonCompleted = completedSet.has(activeLesson.id);

  const selectSituation = (situationId: SituationId, jumpToWorkspace = false) => {
    const target = CURRICULUM.find((s) => s.id === situationId);
    if (!target) return;
    const firstPending =
      target.lessons.find((l) => !completedSet.has(l.id)) ?? target.lessons[0];

    onUpdateState((prev) => ({
      ...prev,
      activeSituationId: target.id,
      activeLessonId: firstPending.id,
    }));
    setYtError(null);
    setYtInput('');

    if (jumpToWorkspace && workspaceRef.current) {
      workspaceRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const selectLesson = (lessonId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      activeLessonId: lessonId,
    }));
    setYtError(null);
    setYtInput('');
  };

  const handleUrgencyClick = (target: 'all' | SituationId) => {
    setUrgencyFilter(target);
    if (target !== 'all') {
      selectSituation(target, true);
    }
  };

  const handleSpeak = (text: string) => {
    const ok = speakEnglishPhrase(text);
    if (!ok) {
      setSpeechNotice(t.speechUnavailable);
      setTimeout(() => setSpeechNotice(null), 3500);
    } else {
      setSpeechNotice(null);
    }
  };

  const handleCopyPhrase = async (phraseId: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPhraseId(phraseId);
      setTimeout(() => setCopiedPhraseId((curr) => (curr === phraseId ? null : curr)), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const toggleMasteredPhrase = (phraseId: string) => {
    onUpdateState((prev) => {
      const exists = prev.masteredPhrases.includes(phraseId);
      const next = exists
        ? prev.masteredPhrases.filter((id) => id !== phraseId)
        : [...prev.masteredPhrases, phraseId];
      return { ...prev, masteredPhrases: next };
    });
  };

  const toggleLessonCompleted = () => {
    onUpdateState((prev) => {
      const exists = prev.completedLessons.includes(activeLesson.id);
      const next = exists
        ? prev.completedLessons.filter((id) => id !== activeLesson.id)
        : [...prev.completedLessons, activeLesson.id];
      return { ...prev, completedLessons: next };
    });
  };

  const handleAnswerQuiz = (questionId: string, optionIndex: number) => {
    onUpdateState((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [activeLesson.id]: {
          ...(prev.quizAnswers[activeLesson.id] || {}),
          [questionId]: optionIndex,
        },
      },
    }));
  };

  const handleResetQuiz = () => {
    onUpdateState((prev) => {
      const nextQuiz = { ...prev.quizAnswers };
      delete nextQuiz[activeLesson.id];
      return { ...prev, quizAnswers: nextQuiz };
    });
  };

  const handleApplyYoutube = () => {
    const parsed = extractYoutubeId(ytInput);
    if (!parsed) {
      setYtError(t.youtubeEmbedError);
      return;
    }
    setYtError(null);
    onUpdateState((prev) => ({
      ...prev,
      customYoutubeIds: {
        ...prev.customYoutubeIds,
        [activeLesson.id]: parsed,
      },
    }));
    setYtInput('');
  };

  const handleClearYoutube = () => {
    onUpdateState((prev) => {
      const nextYt = { ...prev.customYoutubeIds };
      delete nextYt[activeLesson.id];
      return { ...prev, customYoutubeIds: nextYt };
    });
    setYtError(null);
  };

  const handleNoteChange = (value: string) => {
    onUpdateState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [activeLesson.id]: value,
      },
    }));
  };

  const shareUrl = buildCanonicalShareUrl(state);
  const localizedSitMeta = t.situationsMeta[activeSituation.id];
  const whatsAppUrl = buildWhatsAppShareUrl(
    `SituationalCue — ${localizedSitMeta.title} (${activeLesson.title}):`,
    shareUrl
  );

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2200);
    } catch {
      // Fallback: update location hash directly so user can copy from address bar
      if (typeof window !== 'undefined') {
        window.location.hash = shareUrl.split('#')[1] ? `#${shareUrl.split('#')[1]}` : '';
      }
    }
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `situationalcue-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const raw = JSON.parse(String(reader.result || '{}'));
        if (!raw || typeof raw !== 'object' || !('activeSituationId' in raw)) {
          throw new Error('Invalid shape');
        }
        const sanitized = sanitizeState(raw, state.lang);
        onUpdateState(() => sanitized);
        setBackupFeedback({ type: 'success', message: t.importSuccess });
      } catch {
        setBackupFeedback({ type: 'error', message: t.importError });
      } finally {
        e.target.value = '';
        setTimeout(() => setBackupFeedback(null), 4000);
      }
    };
    reader.readAsText(file);
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const displayedSituations =
    urgencyFilter === 'all'
      ? CURRICULUM
      : CURRICULUM.filter((s) => s.id === urgencyFilter);

  return (
    <div className="space-y-8">
      {/* Urgency Quick Selector + 8 Situational Routes */}
      <section id="scenarios" aria-labelledby="urgency-heading" className="print:hidden space-y-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6">
          <h2 id="urgency-heading" className="text-base font-bold text-slate-900 mb-3">
            {t.urgencyHeading}
          </h2>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.urgencyHeading}>
            <button
              type="button"
              role="tab"
              aria-selected={urgencyFilter === 'all'}
              onClick={() => handleUrgencyClick('all')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                urgencyFilter === 'all'
                  ? 'bg-[#1E40AF] text-white'
                  : 'bg-[#F8FAFC] text-slate-700 border border-[#E2E8F0] hover:border-[#1E40AF]/50'
              }`}
            >
              {t.allSituationsLabel}
            </button>
            {CURRICULUM.map((sit) => {
              const meta = t.situationsMeta[sit.id];
              const isSelected = urgencyFilter === sit.id;
              return (
                <button
                  key={sit.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleUrgencyClick(sit.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E40AF] text-white'
                      : 'bg-[#F8FAFC] text-slate-700 border border-[#E2E8F0] hover:border-[#1E40AF]/50'
                  }`}
                >
                  {meta.urgencyLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* 8 Situations Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayedSituations.map((sit) => {
            const meta = t.situationsMeta[sit.id];
            const isActive = sit.id === activeSituation.id;
            const doneCount = sit.lessons.filter((l) => completedSet.has(l.id)).length;
            const pct = Math.round((doneCount / sit.lessons.length) * 100);
            const allDone = doneCount === sit.lessons.length;

            return (
              <button
                key={sit.id}
                id={`situation-${sit.order}`}
                type="button"
                onClick={() => selectSituation(sit.id, true)}
                className={`text-start rounded-xl p-4 border transition-colors cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-white border-[#1E40AF] ring-1 ring-[#1E40AF]'
                    : 'bg-white border-[#E2E8F0] hover:border-slate-400'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="font-semibold text-[#1E40AF] tabular-nums">
                      0{sit.order}
                    </span>
                    <span className="tabular-nums">
                      {doneCount}/{sit.lessons.length} {t.lessonsUnit} · {pct}%
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 leading-snug mb-1">
                    {meta.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {meta.subtitle}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E2E8F0]">
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-200 ${
                        allDone ? 'bg-[#059669]' : 'bg-[#1E40AF]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Active Scenario & Lesson Workspace (Printable) */}
      <section
        id="workspace"
        ref={workspaceRef}
        aria-labelledby="active-lesson-title"
        className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-8 space-y-6"
      >
        {/* Situation Header + Lesson Tabs */}
        <div className="border-b border-[#E2E8F0] pb-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                <span className="font-semibold text-[#1E40AF] tabular-nums">
                  0{activeSituation.order}
                </span>
                <span aria-hidden="true">·</span>
                <span>{localizedSitMeta.title}</span>
                <span aria-hidden="true">·</span>
                <span>{activeSituation.registerOverview}</span>
              </div>
              <h2
                id="active-lesson-title"
                className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance"
              >
                {activeLesson.title}
              </h2>
              <p className="text-sm text-slate-600 mt-1 max-w-3xl">
                {activeLesson.focus}
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-1 shrink-0">
              <span className="text-xs text-slate-500">{t.situationProgressLabel}</span>
              <div className="text-lg font-bold text-slate-900 tabular-nums">
                {situationCompletedCount} / {activeSituation.lessons.length} {t.lessonsUnit} ({situationPercent}%)
              </div>
            </div>
          </div>

          {/* 3 Lesson Tabs */}
          <div className="flex flex-wrap gap-2 print:hidden" role="tablist">
            {activeSituation.lessons.map((lesson) => {
              const active = lesson.id === activeLesson.id;
              const done = completedSet.has(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectLesson(lesson.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1E40AF] text-white'
                      : 'bg-[#F8FAFC] text-slate-700 border border-[#E2E8F0] hover:border-[#1E40AF]/50'
                  }`}
                >
                  {done && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        active ? 'text-emerald-200' : 'text-[#059669]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="tabular-nums">
                    L{lesson.number}: {lesson.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Register & Situational Tone Cue (Amber #D97706 semantic styling without border-l-4) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 print-avoid-break">
          <div className="lg:col-span-2 rounded-lg border border-amber-200 bg-amber-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#B45309] mb-1">
              <AlertCircle className="w-4 h-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>
                {t.toneCueLabel} · {t.registerLabel}: {activeLesson.register}
              </span>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              {activeLesson.toneTip}
            </p>
          </div>

          {/* Curated YouTube Search Actions */}
          <div className="print:hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
              <Youtube className="w-4 h-4 text-red-600 shrink-0" aria-hidden="true" />
              <span>YouTube Listening Practice</span>
            </div>
            <div className="flex flex-col gap-2">
              <a
                href={buildYoutubeSearchUrl(activeLesson.youtubeQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#1E40AF] text-xs font-semibold text-[#1E40AF] transition-colors"
              >
                <span className="truncate">{t.youtubeLessonButton}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={buildYoutubeSearchUrl(activeSituation.youtubeModuleQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#1E40AF] text-xs font-medium text-slate-700 transition-colors"
              >
                <span className="truncate">{t.youtubeModuleButton}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Optional Local YouTube Embed Tester (only renders iframe with validated user ID) */}
        <div className="print:hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label
              htmlFor="youtube-id-input"
              className="text-xs font-bold text-slate-900 flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
              <span>{t.youtubeEmbedHeading}</span>
            </label>
            {activeCustomYtId && (
              <button
                type="button"
                onClick={handleClearYoutube}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer self-start sm:self-auto"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.youtubeEmbedClear}</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              id="youtube-id-input"
              type="text"
              value={ytInput}
              onChange={(e) => setYtInput(e.target.value)}
              placeholder={t.youtubeEmbedPlaceholder}
              className="flex-1 min-w-0 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#1E40AF]"
            />
            <button
              type="button"
              onClick={handleApplyYoutube}
              className="px-4 py-2 rounded-lg bg-[#1E40AF] hover:bg-blue-900 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.youtubeEmbedApply}
            </button>
          </div>

          {ytError ? (
            <p className="text-xs text-red-600 font-medium">{ytError}</p>
          ) : (
            <p className="text-xs text-slate-500">{t.youtubeEmbedHint}</p>
          )}

          {activeCustomYtId && (
            <div className="aspect-video w-full max-w-2xl rounded-lg overflow-hidden border border-[#E2E8F0] bg-slate-900">
              <iframe
                title={`YouTube player for ${activeLesson.title}`}
                src={`https://www.youtube.com/embed/${activeCustomYtId}`}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          )}
        </div>

        {/* Adapted Phrase Cards */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              {t.phrasesHeading}
            </h3>
            {speechNotice && (
              <span className="text-xs font-medium text-[#D97706]">
                {speechNotice}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeLesson.phrases.map((phrase) => {
              const isMastered = masteredSet.has(phrase.id);
              const isCopied = copiedPhraseId === phrase.id;

              return (
                <article
                  key={phrase.id}
                  className={`print-avoid-break rounded-lg border p-4 flex flex-col justify-between gap-3 transition-colors ${
                    isMastered
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{phrase.registerTag}</span>
                      {isMastered && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.masteredDoneButton}</span>
                        </span>
                      )}
                    </div>

                    <p
                      lang="en"
                      dir="ltr"
                      className="text-sm sm:text-base font-semibold text-slate-900 leading-snug"
                    >
                      “{phrase.english}”
                    </p>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      {phrase.usageContext} · <span className="text-slate-500">{phrase.pronunciationTip}</span>
                    </p>
                  </div>

                  <div className="print:hidden flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                    <button
                      type="button"
                      onClick={() => handleSpeak(phrase.english)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#E2E8F0] hover:border-[#1E40AF] text-xs font-medium text-slate-700 cursor-pointer transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-[#1E40AF]" aria-hidden="true" />
                      <span>{t.speakButton}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyPhrase(phrase.id, phrase.english)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white border border-[#E2E8F0] hover:border-[#1E40AF] text-xs font-medium text-slate-700 cursor-pointer transition-colors"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                      )}
                      <span>{isCopied ? t.copiedLabel : t.copyButton}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleMasteredPhrase(phrase.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ms-auto ${
                        isMastered
                          ? 'bg-[#059669] text-white'
                          : 'bg-white border border-[#E2E8F0] text-slate-700 hover:border-[#059669] hover:text-[#059669]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isMastered ? t.masteredDoneButton : t.masteredButton}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Key Situational Vocabulary */}
        <div className="print-avoid-break rounded-lg border border-[#E2E8F0] p-4 bg-[#F8FAFC]">
          <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#1E40AF]" aria-hidden="true" />
            <span>{t.vocabHeading}</span>
          </h3>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {activeLesson.vocabulary.map((item) => (
              <div
                key={item.term}
                className="bg-white border border-[#E2E8F0] rounded-md px-3 py-2"
              >
                <dt lang="en" dir="ltr" className="text-xs font-bold text-[#1E40AF]">
                  {item.term}
                </dt>
                <dd className="text-xs text-slate-600 mt-0.5 leading-snug">
                  {item.meaning}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Instant Situational Self-Test */}
        <div className="print-avoid-break space-y-4 border-t border-[#E2E8F0] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <h3 className="text-base font-bold text-slate-900">
                {t.selfTestHeading}
              </h3>
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                {quizCorrectCount} / {activeLesson.quiz.length} ·{' '}
                {quizAnsweredCount > 0
                  ? `${Math.round((quizCorrectCount / activeLesson.quiz.length) * 100)}%`
                  : '0%'}
              </span>
            </div>

            {quizAnsweredCount > 0 && (
              <button
                type="button"
                onClick={handleResetQuiz}
                className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#1E40AF] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.selfTestReset}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {activeLesson.quiz.map((q, qIdx) => {
              const selected = activeQuizAnswers[q.id];
              const hasAnswered = typeof selected === 'number';
              const isCorrect = hasAnswered && selected === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <p className="text-xs font-bold text-slate-900 leading-snug">
                      <span className="tabular-nums text-[#1E40AF] me-1">Q{qIdx + 1}.</span>
                      {q.prompt}
                    </p>

                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = selected === optIdx;
                        const isOptionCorrect = optIdx === q.correctIndex;
                        let btnStyle =
                          'bg-white border-[#E2E8F0] text-slate-700 hover:border-[#1E40AF]';

                        if (hasAnswered) {
                          if (isOptionCorrect) {
                            btnStyle =
                              'bg-emerald-50 border-[#059669] text-emerald-900 font-semibold';
                          } else if (isPicked) {
                            btnStyle =
                              'bg-amber-50 border-[#D97706] text-amber-900';
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleAnswerQuiz(q.id, optIdx)}
                            className={`w-full text-start text-xs rounded-md border px-3 py-2 transition-colors cursor-pointer ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {hasAnswered && (
                    <div
                      className={`text-xs rounded-md px-3 py-2 border ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : 'bg-amber-50 border-amber-200 text-amber-900'
                      }`}
                    >
                      <span className="font-bold me-1">
                        {isCorrect ? t.correctLabel : t.tryAgainLabel}:
                      </span>
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Personal Notes */}
        <div className="print-avoid-break space-y-2 border-t border-[#E2E8F0] pt-5">
          <label htmlFor="lesson-notes" className="block text-sm font-bold text-slate-900">
            {t.notesHeading}
          </label>
          <textarea
            id="lesson-notes"
            rows={3}
            value={state.notes[activeLesson.id] || ''}
            onChange={(e) => handleNoteChange(e.target.value)}
            placeholder={t.notesPlaceholder}
            className="w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-2 focus:outline-[#1E40AF]"
          />
        </div>

        {/* Lesson Completion, Share (#s= + WhatsApp), JSON Backup & Print Bar */}
        <div className="print:hidden border-t border-[#E2E8F0] pt-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={toggleLessonCompleted}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition-colors cursor-pointer ${
                isLessonCompleted
                  ? 'bg-[#059669] hover:bg-emerald-700 text-white'
                  : 'bg-[#1E40AF] hover:bg-blue-900 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {isLessonCompleted ? t.completedDoneButton : t.markCompletedButton}
              </span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>{t.shareWhatsAppButton}</span>
              </a>

              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-300 hover:bg-amber-100 text-[#B45309] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Share2 className="w-4 h-4 text-[#D97706]" aria-hidden="true" />
                <span>{shareCopied ? t.shareLinkCopied : t.copyShareLinkButton}</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] hover:border-slate-400 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{t.printStudySheetButton}</span>
              </button>
            </div>
          </div>

          {/* Local JSON Backup & Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E8F0] text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1E40AF] text-slate-700 font-medium cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.exportJsonButton}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#1E40AF] text-slate-700 font-medium cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.importJsonButton}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportJson}
                className="hidden"
                aria-label={t.importJsonButton}
              />

              {backupFeedback && (
                <span
                  className={`font-medium ${
                    backupFeedback.type === 'success' ? 'text-[#059669]' : 'text-red-600'
                  }`}
                >
                  {backupFeedback.message}
                </span>
              )}
            </div>

            <div>
              {confirmReset ? (
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetAll();
                      setConfirmReset(false);
                    }}
                    className="px-2.5 py-1 rounded bg-red-600 text-white font-semibold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded border border-[#E2E8F0] text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-slate-500 hover:text-red-600 font-medium cursor-pointer"
                >
                  {t.resetProgressButton}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
