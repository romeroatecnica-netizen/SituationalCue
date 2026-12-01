import type { LangCode, TranslationBundle } from '../types/course';

export const CANONICAL_ORIGIN = 'https://situationalcue.bastelar.com';

export const SUPPORTED_LANGS: readonly LangCode[] = [
  'en',
  'es',
  'fr',
  'de',
  'pt',
  'ar',
  'hi',
  'ru',
  'zh',
  'ja',
] as const;

export function getCanonicalUrlForLang(lang: LangCode): string {
  return lang === 'en' ? `${CANONICAL_ORIGIN}/` : `${CANONICAL_ORIGIN}/?lang=${lang}`;
}

export function syncHeadSeo(bundle: TranslationBundle): void {
  if (typeof document === 'undefined') return;

  const html = document.documentElement;
  html.lang = bundle.code;
  html.dir = bundle.dir;

  document.title = bundle.seoTitle;

  const setMeta = (selector: string, attr: 'name' | 'property', key: string, content: string) => {
    let el = document.head.querySelector<HTMLMetaElement>(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  const canonicalUrl = getCanonicalUrlForLang(bundle.code);

  setMeta('meta[name="description"]', 'name', 'description', bundle.seoDescription);
  setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  setMeta('meta[property="og:title"]', 'property', 'og:title', bundle.seoTitle);
  setMeta('meta[property="og:description"]', 'property', 'og:description', bundle.seoDescription);
  setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', bundle.seoTitle);
  setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', bundle.seoDescription);

  let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.href = canonicalUrl;

  // Ensure x-default and all 10 hreflang alternates point exclusively to CANONICAL_ORIGIN
  const desiredAlternates: Array<{ hreflang: string; href: string }> = [
    { hreflang: 'x-default', href: `${CANONICAL_ORIGIN}/` },
    ...SUPPORTED_LANGS.map((code) => ({
      hreflang: code,
      href: getCanonicalUrlForLang(code),
    })),
  ];

  desiredAlternates.forEach(({ hreflang, href }) => {
    let alt = document.head.querySelector<HTMLLinkElement>(
      `link[rel="alternate"][hreflang="${hreflang}"]`
    );
    if (!alt) {
      alt = document.createElement('link');
      alt.rel = 'alternate';
      alt.hreflang = hreflang;
      document.head.appendChild(alt);
    }
    alt.href = href;
  });

  // Dynamic JSON-LD (WebApplication + Course + HowTo + FAQPage)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: 'SituationalCue',
        url: canonicalUrl,
        applicationCategory: 'EducationalApplication',
        operatingSystem: 'All',
        inLanguage: bundle.code,
        description: bundle.seoDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'EUR',
        },
      },
      {
        '@type': 'Course',
        name: bundle.seoTitle,
        description: bundle.seoDescription,
        inLanguage: 'en',
        provider: {
          '@type': 'Organization',
          name: 'SituationalCue',
          url: `${CANONICAL_ORIGIN}/`,
        },
        numberOfCredits: 24,
        educationalLevel: 'A2-C1 Practical Conversational',
      },
      {
        '@type': 'HowTo',
        name: bundle.heroTitle,
        description: bundle.heroDescription,
        step: [
          {
            '@type': 'HowToStep',
            position: 1,
            name: bundle.svgStep1Title,
            text: bundle.svgStep1Sub,
          },
          {
            '@type': 'HowToStep',
            position: 2,
            name: bundle.svgStep2Title,
            text: bundle.svgStep2Sub,
          },
          {
            '@type': 'HowToStep',
            position: 3,
            name: bundle.svgStep3Title,
            text: bundle.svgStep3Sub,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: bundle.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      },
    ],
  };

  let ldScript = document.head.querySelector<HTMLScriptElement>('#situationalcue-jsonld');
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'situationalcue-jsonld';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify(jsonLd);
}
