import { CANONICAL_ORIGIN, SUPPORTED_LANGS } from '../config/seo';
import type {
  LangCode,
  SharedHashPayload,
  SituationId,
  UserProgressState,
} from '../types/course';
import { CURRICULUM } from '../data/curriculum';

const STORAGE_KEY = 'situationalcue_state_v1';

const VALID_SITUATION_IDS = new Set<SituationId>(CURRICULUM.map((s) => s.id));
const VALID_LESSON_IDS = new Set<string>(
  CURRICULUM.flatMap((s) => s.lessons.map((l) => l.id))
);

export function isValidLang(value: string | null | undefined): value is LangCode {
  return Boolean(value && (SUPPORTED_LANGS as readonly string[]).includes(value));
}

export function detectInitialLang(): LangCode {
  if (typeof window === 'undefined') return 'en';

  // 1. Explicit URL query parameter ?lang=xx
  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang')?.toLowerCase();
  if (isValidLang(queryLang)) return queryLang;

  // 2. Shared hash state #s=...
  const shared = decodeSharedHash(window.location.hash);
  if (shared && isValidLang(shared.l)) return shared.l;

  // 3. Saved preference in localStorage
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProgressState>;
      if (isValidLang(parsed.lang)) return parsed.lang;
    }
  } catch {
    // ignore storage read error
  }

  // 4. Browser navigator.language
  const navLang = (window.navigator.language || 'en').slice(0, 2).toLowerCase();
  if (isValidLang(navLang)) return navLang;

  return 'en';
}

export function getDefaultState(lang: LangCode): UserProgressState {
  const firstSituation = CURRICULUM[0];
  return {
    lang,
    activeSituationId: firstSituation.id,
    activeLessonId: firstSituation.lessons[0].id,
    completedLessons: [],
    masteredPhrases: [],
    quizAnswers: {},
    customYoutubeIds: {},
    notes: {},
  };
}

export function loadProgressState(): UserProgressState {
  const detectedLang = detectInitialLang();
  const fallback = getDefaultState(detectedLang);

  if (typeof window === 'undefined') return fallback;

  let merged = { ...fallback };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserProgressState>;
      merged = sanitizeState(parsed, detectedLang);
    }
  } catch {
    // ignore malformed localStorage
  }

  // Hydrate from URL hash (#s=...) if present
  const shared = decodeSharedHash(window.location.hash);
  if (shared) {
    if (isValidLang(shared.l)) merged.lang = shared.l;
    if (VALID_SITUATION_IDS.has(shared.s)) merged.activeSituationId = shared.s;
    if (VALID_LESSON_IDS.has(shared.ls)) merged.activeLessonId = shared.ls;
    const combinedCompleted = new Set([
      ...merged.completedLessons,
      ...shared.c.filter((id) => VALID_LESSON_IDS.has(id)),
    ]);
    merged.completedLessons = Array.from(combinedCompleted);
  }

  return merged;
}

export function sanitizeState(
  raw: Partial<UserProgressState>,
  fallbackLang: LangCode = 'en'
): UserProgressState {
  const lang = isValidLang(raw.lang) ? raw.lang : fallbackLang;
  const activeSituationId =
    raw.activeSituationId && VALID_SITUATION_IDS.has(raw.activeSituationId)
      ? raw.activeSituationId
      : CURRICULUM[0].id;

  const situation =
    CURRICULUM.find((s) => s.id === activeSituationId) ?? CURRICULUM[0];

  const activeLessonId =
    raw.activeLessonId && VALID_LESSON_IDS.has(raw.activeLessonId)
      ? raw.activeLessonId
      : situation.lessons[0].id;

  const completedLessons = Array.isArray(raw.completedLessons)
    ? Array.from(new Set(raw.completedLessons.filter((id) => typeof id === 'string' && VALID_LESSON_IDS.has(id))))
    : [];

  const masteredPhrases = Array.isArray(raw.masteredPhrases)
    ? Array.from(new Set(raw.masteredPhrases.filter((id) => typeof id === 'string')))
    : [];

  const quizAnswers: Record<string, Record<string, number>> = {};
  if (raw.quizAnswers && typeof raw.quizAnswers === 'object') {
    for (const [lessonId, answers] of Object.entries(raw.quizAnswers)) {
      if (VALID_LESSON_IDS.has(lessonId) && answers && typeof answers === 'object') {
        const cleanAnswers: Record<string, number> = {};
        for (const [qId, idx] of Object.entries(answers)) {
          if (typeof idx === 'number' && Number.isInteger(idx) && idx >= 0 && idx <= 2) {
            cleanAnswers[qId] = idx;
          }
        }
        quizAnswers[lessonId] = cleanAnswers;
      }
    }
  }

  const customYoutubeIds: Record<string, string> = {};
  if (raw.customYoutubeIds && typeof raw.customYoutubeIds === 'object') {
    for (const [lessonId, ytId] of Object.entries(raw.customYoutubeIds)) {
      if (VALID_LESSON_IDS.has(lessonId) && typeof ytId === 'string') {
        const extracted = extractYoutubeId(ytId);
        if (extracted) customYoutubeIds[lessonId] = extracted;
      }
    }
  }

  const notes: Record<string, string> = {};
  if (raw.notes && typeof raw.notes === 'object') {
    for (const [lessonId, note] of Object.entries(raw.notes)) {
      if (VALID_LESSON_IDS.has(lessonId) && typeof note === 'string') {
        notes[lessonId] = note.slice(0, 4000);
      }
    }
  }

  return {
    lang,
    activeSituationId,
    activeLessonId,
    completedLessons,
    masteredPhrases,
    quizAnswers,
    customYoutubeIds,
    notes,
  };
}

export function saveProgressState(state: UserProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Direct 11-char ID
  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const candidate = url.pathname.slice(1).split('/')[0];
      return /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }
      const parts = url.pathname.split('/').filter(Boolean);
      if ((parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live') && parts[1]) {
        return /^[A-Za-z0-9_-]{11}$/.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function buildYoutubeSearchUrl(query: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeSharedHash(state: UserProgressState): string {
  const payload: SharedHashPayload = {
    v: 1,
    l: state.lang,
    s: state.activeSituationId,
    ls: state.activeLessonId,
    c: state.completedLessons,
  };
  return `#s=${toBase64Url(JSON.stringify(payload))}`;
}

export function decodeSharedHash(hash: string): SharedHashPayload | null {
  if (!hash || !hash.startsWith('#s=')) return null;
  try {
    const encoded = hash.slice(3);
    const json = fromBase64Url(encoded);
    const parsed = JSON.parse(json) as Partial<SharedHashPayload>;
    if (
      parsed.v === 1 &&
      isValidLang(parsed.l) &&
      parsed.s &&
      VALID_SITUATION_IDS.has(parsed.s) &&
      typeof parsed.ls === 'string' &&
      Array.isArray(parsed.c)
    ) {
      return {
        v: 1,
        l: parsed.l,
        s: parsed.s,
        ls: VALID_LESSON_IDS.has(parsed.ls) ? parsed.ls : CURRICULUM[0].lessons[0].id,
        c: parsed.c.filter((id): id is string => typeof id === 'string' && VALID_LESSON_IDS.has(id)),
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function buildCanonicalShareUrl(state: UserProgressState): string {
  const langParam = state.lang === 'en' ? '' : `?lang=${state.lang}`;
  return `${CANONICAL_ORIGIN}/${langParam}${encodeSharedHash(state)}`;
}

export function buildWhatsAppShareUrl(message: string, shareUrl: string): string {
  return `https://wa.me/?text=${encodeURIComponent(`${message} ${shareUrl}`)}`;
}

export function speakEnglishPhrase(text: string): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 0.94;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en-GB')) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
