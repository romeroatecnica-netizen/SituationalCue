import { ExternalLink } from 'lucide-react';
import {
  AFFILIATE_PRODUCTS,
  buildAmazonEsUrl,
  type AffiliateProductItem,
} from '../config/affiliate';
import type { TranslationBundle } from '../types/course';

interface AffiliateShowcaseProps {
  t: TranslationBundle;
}

function ProductThumbnail({ type }: { type: AffiliateProductItem['visualType'] }) {
  switch (type) {
    case 'headphones':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="90" rx="8" fill="#EFF6FF" />
          <path
            d="M32 52 C32 28, 88 28, 88 52"
            fill="none"
            stroke="#1E40AF"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect x="24" y="46" width="14" height="24" rx="6" fill="#1E40AF" />
          <rect x="82" y="46" width="14" height="24" rx="6" fill="#1E40AF" />
          <path
            d="M88 64 C88 74, 72 76, 62 74"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="60" cy="74" r="3" fill="#059669" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="90" rx="8" fill="#FEF3C7" />
          <rect x="34" y="14" width="52" height="62" rx="4" fill="#FFFFFF" stroke="#D97706" strokeWidth="2" />
          <rect x="34" y="14" width="10" height="62" rx="2" fill="#D97706" />
          <line x1="50" y1="28" x2="78" y2="28" stroke="#1E40AF" strokeWidth="3" strokeLinecap="round" />
          <line x1="50" y1="38" x2="74" y2="38" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <line x1="50" y1="46" x2="70" y2="46" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <rect x="50" y="56" width="26" height="10" rx="3" fill="#EFF6FF" />
        </svg>
      );
    case 'pocket-guide':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="90" rx="8" fill="#ECFDF5" />
          <rect x="38" y="16" width="44" height="58" rx="5" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
          <circle cx="60" cy="36" r="10" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
          <path d="M52 36 H68 M60 26 V46" stroke="#059669" strokeWidth="1.5" />
          <line x1="48" y1="54" x2="72" y2="54" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="52" y1="62" x2="68" y2="62" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'flashcards':
      return (
        <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="90" rx="8" fill="#F1F5F9" />
          <rect x="26" y="24" width="54" height="36" rx="4" fill="#E2E8F0" transform="rotate(-6 53 42)" />
          <rect x="36" y="26" width="56" height="38" rx="4" fill="#FFFFFF" stroke="#1E40AF" strokeWidth="2" />
          <line x1="46" y1="38" x2="80" y2="38" stroke="#1E40AF" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="46" y1="48" x2="72" y2="48" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <circle cx="82" cy="54" r="4" fill="#059669" />
        </svg>
      );
  }
}

export function AffiliateShowcase({ t }: AffiliateShowcaseProps) {
  return (
    <section
      aria-labelledby="affiliate-heading"
      className="print:hidden bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h2 id="affiliate-heading" className="text-xl font-bold text-slate-900 tracking-tight">
            {t.affiliateHeading}
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            {t.affiliateSubheading}
          </p>
        </div>
        <span className="text-xs text-slate-500 whitespace-nowrap">
          amazon.es · tag=bastelar-21
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {AFFILIATE_PRODUCTS.map((item) => {
          const href = buildAmazonEsUrl(item.searchQuery);
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between border border-[#E2E8F0] rounded-lg p-4 bg-[#F8FAFC] hover:border-[#1E40AF]/40 transition-colors"
            >
              <div>
                <div className="w-full h-28 rounded-lg overflow-hidden border border-[#E2E8F0] bg-white mb-3">
                  <ProductThumbnail type={item.visualType} />
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1.5">
                  <span className="truncate">{item.badge}</span>
                  <span className="font-semibold text-[#1E40AF] tabular-nums whitespace-nowrap">
                    {t.affiliatePricePrefix} {item.priceRange}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-slate-900 leading-snug mb-1.5">
                  {item.titles[t.code]}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {item.descriptions[t.code]}
                </p>
              </div>

              <a
                href={href}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="inline-flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg bg-[#1E40AF] hover:bg-blue-900 text-white text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>{t.affiliateCta}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </a>
            </article>
          );
        })}
      </div>

      <p className="mt-5 pt-4 border-t border-[#E2E8F0] text-xs text-slate-500 leading-relaxed">
        {t.affiliateDisclosure}
      </p>
    </section>
  );
}
