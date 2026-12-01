import { useEffect, useMemo, useState } from 'react';
import { AdSenseSlot } from './components/AdSenseSlot';
import { AffiliateShowcase } from './components/AffiliateShowcase';
import { CourseWorkspace } from './components/CourseWorkspace';
import { EditorialSeoSection } from './components/EditorialSeoSection';
import { SituationalCueSvg } from './components/SituationalCueSvg';
import { SUPPORTED_LANGS, syncHeadSeo } from './config/seo';
import { CURRICULUM, TOTAL_LESSONS_COUNT } from './data/curriculum';
import { TRANSLATIONS } from './data/i18n';
import type { LangCode, UserProgressState } from './types/course';
import {
  encodeSharedHash,
  getDefaultState,
  loadProgressState,
  saveProgressState,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<UserProgressState>(() => loadProgressState());

  const t = TRANSLATIONS[state.lang] ?? TRANSLATIONS.en;

  // Persist localStorage, sync <head> SEO/JSON-LD/RTL, and keep URL #s=... in sync
  useEffect(() => {
    saveProgressState(state);
    syncHeadSeo(t);

    if (typeof window !== 'undefined') {
      const nextHash = encodeSharedHash(state);
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
      }
    }
  }, [state, t]);

  const handleLangChange = (nextLang: LangCode) => {
    setState((prev) => ({ ...prev, lang: nextLang }));
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextLang === 'en') {
        url.searchParams.delete('lang');
      } else {
        url.searchParams.set('lang', nextLang);
      }
      window.history.replaceState(null, '', url.toString());
    }
  };

  const handleResetAll = () => {
    setState((prev) => getDefaultState(prev.lang));
  };

  const courseStats = useMemo(() => {
    const completedCount = state.completedLessons.length;
    const coursePercent = Math.round((completedCount / TOTAL_LESSONS_COUNT) * 100);
    const totalPhrases = CURRICULUM.reduce(
      (acc, sit) => acc + sit.lessons.reduce((lAcc, l) => lAcc + l.phrases.length, 0),
      0
    );
    const masteredCount = state.masteredPhrases.length;

    let answered = 0;
    let correct = 0;
    for (const sit of CURRICULUM) {
      for (const lesson of sit.lessons) {
        const answers = state.quizAnswers[lesson.id];
        if (!answers) continue;
        for (const q of lesson.quiz) {
          if (typeof answers[q.id] === 'number') {
            answered += 1;
            if (answers[q.id] === q.correctIndex) correct += 1;
          }
        }
      }
    }
    const quizPercent = answered > 0 ? Math.round((correct / answered) * 100) : 0;

    return {
      completedCount,
      coursePercent,
      masteredCount,
      totalPhrases,
      quizPercent,
      answered,
    };
  }, [state.completedLessons, state.masteredPhrases, state.quizAnswers]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones (Wordmark — Nav Links — Language Selector) */}
      <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-lg font-extrabold tracking-tight text-[#1E40AF] whitespace-nowrap shrink-0 font-display"
          >
            SituationalCue
          </a>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#scenarios"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navScenarios}
            </a>
            <a
              href="#workspace"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navWorkspace}
            </a>
            <a
              href="#guide"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navGuide}
            </a>
            <a
              href="#faq"
              className="hover:text-[#1E40AF] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navFaq}
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <label htmlFor="lang-select" className="sr-only">
              Language
            </label>
            <select
              id="lang-select"
              value={state.lang}
              onChange={(e) => handleLangChange(e.target.value as LangCode)}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-800 hover:border-[#1E40AF] focus:outline-2 focus:outline-[#1E40AF] cursor-pointer"
            >
              {SUPPORTED_LANGS.map((code) => (
                <option key={code} value={code}>
                  {TRANSLATIONS[code].nativeName} ({code.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero & Course-wide Tabular Progress Strip */}
        <section className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-2">
              <p className="text-xs font-semibold text-[#1E40AF]">
                {t.brandSubtitle} · 8 Scenarios · 24 Lessons
              </p>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight text-balance">
                {t.heroTitle}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {t.heroDescription}
              </p>
            </div>

            {/* Course-wide Tabular Metrics */}
            <div className="grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-s border-[#E2E8F0] pt-4 lg:pt-0 lg:ps-6 shrink-0">
              <div>
                <div className="text-xs text-slate-500">{t.progressCourseLabel}</div>
                <div className="text-lg sm:text-xl font-extrabold text-[#1E40AF] tabular-nums mt-0.5">
                  {courseStats.completedCount}/{TOTAL_LESSONS_COUNT}
                </div>
                <div className="text-xs font-semibold text-[#059669] tabular-nums">
                  {courseStats.coursePercent}%
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">{t.masteredUnit}</div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {courseStats.masteredCount}/{courseStats.totalPhrases}
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {Math.round((courseStats.masteredCount / courseStats.totalPhrases) * 100)}%
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500">{t.quizScoreUnit}</div>
                <div className="text-lg sm:text-xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {courseStats.quizPercent}%
                </div>
                <div className="text-xs text-slate-500 tabular-nums">
                  {courseStats.answered}/72 Q
                </div>
              </div>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden print:hidden">
            <div
              className="h-full bg-[#059669] transition-all duration-200"
              style={{ width: `${courseStats.coursePercent}%` }}
            />
          </div>
        </section>

        {/* Static Architectural SVG Diagram */}
        <SituationalCueSvg t={t} />

        {/* Interactive 8-Scenario Course Workspace */}
        <CourseWorkspace
          t={t}
          state={state}
          onUpdateState={setState}
          onResetAll={handleResetAll}
        />

        {/* AdSense Slot 1: Between Interactive Course and Affiliate/Editorial Sections */}
        <AdSenseSlot slotId="situationalcue-mid-horizontal" variant="horizontal" />

        {/* Contextual Amazon.es Affiliate Showcase */}
        <AffiliateShowcase t={t} />

        {/* SEO Editorial Guide + Transparent Notice + Interactive FAQ */}
        <EditorialSeoSection t={t} />

        {/* AdSense Slot 2: Bottom of Page */}
        <AdSenseSlot slotId="situationalcue-bottom-rectangle" variant="rectangle" />
      </main>

      <footer className="print:hidden border-t border-[#E2E8F0] bg-white mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>{t.footerNote}</span>
          <span>https://situationalcue.bastelar.com/</span>
        </div>
      </footer>
    </div>
  );
}
