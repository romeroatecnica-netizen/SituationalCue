import { useState } from 'react';
import { ChevronDown, Info } from 'lucide-react';
import type { TranslationBundle } from '../types/course';

interface EditorialSeoSectionProps {
  t: TranslationBundle;
}

export function EditorialSeoSection({ t }: EditorialSeoSectionProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  return (
    <div className="space-y-8 print:hidden">
      {/* Transparent Client-Side Architecture Notice */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#1E40AF] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-sm text-slate-700 leading-relaxed">
          {t.transparentNotice}
        </p>
      </div>

      {/* Scannable Editorial SEO Guide */}
      <section
        id="guide"
        aria-labelledby="editorial-heading"
        className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
      >
        <div className="max-w-3xl mb-6">
          <h2 id="editorial-heading" className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            {t.editorialHeading}
          </h2>
          <p className="text-base text-slate-600 mt-2 leading-relaxed">
            {t.editorialIntro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.editorialSections.map((section, idx) => (
            <article key={idx} className="border-t border-[#E2E8F0] pt-4">
              <h3 className="text-base font-bold text-slate-900 mb-2 leading-snug">
                0{idx + 1}. {section.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {section.body}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive FAQ Accordion */}
      <section
        id="faq"
        aria-labelledby="faq-heading"
        className="bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8"
      >
        <h2 id="faq-heading" className="text-xl font-bold text-slate-900 tracking-tight mb-4">
          {t.faqHeading}
        </h2>

        <div className="divide-y divide-[#E2E8F0]">
          {t.faqs.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={idx} className="py-3 first:pt-0 last:pb-0">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 py-2 text-start text-sm sm:text-base font-semibold text-slate-900 hover:text-[#1E40AF] transition-colors focus-visible:outline-2 focus-visible:outline-[#1E40AF] rounded"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#1E40AF]' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pt-1 pb-2 text-sm text-slate-600 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
