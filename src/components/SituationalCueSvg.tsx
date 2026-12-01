import type { TranslationBundle } from '../types/course';

interface SituationalCueSvgProps {
  t: TranslationBundle;
}

export function SituationalCueSvg({ t }: SituationalCueSvgProps) {
  const isRtl = t.dir === 'rtl';

  return (
    <figure className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-6 print:hidden">
      <div className="flex items-center justify-between gap-4 mb-4">
        <figcaption className="text-sm font-semibold text-slate-900 font-display">
          {t.svgCaption}
        </figcaption>
        <span className="text-xs text-slate-500 tabular-nums">
          8 · 24 · 100% client-side
        </span>
      </div>

      <div className="w-full overflow-x-auto" dir="ltr">
        <svg
          viewBox="0 0 960 190"
          role="img"
          aria-label={`${t.svgStep1Title} -> ${t.svgStep2Title} -> ${t.svgStep3Title}`}
          className="w-full min-w-[640px] h-auto block"
        >
          <defs>
            <marker
              id="cue-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1E40AF" />
            </marker>
          </defs>

          {/* Background subtle grid lines */}
          <rect x="0" y="0" width="960" height="190" rx="12" fill="#F8FAFC" />

          {/* Step 1 Node */}
          <g transform={isRtl ? 'translate(660, 25)' : 'translate(24, 25)'}>
            <rect
              width="276"
              height="140"
              rx="10"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <rect x="16" y="18" width="44" height="24" rx="6" fill="#EFF6FF" stroke="#BFDBFE" />
            <text
              x="38"
              y="34"
              textAnchor="middle"
              fill="#1E40AF"
              fontSize="12"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              01
            </text>
            <text
              x="16"
              y="72"
              fill="#0F172A"
              fontSize="15"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {t.svgStep1Title}
            </text>
            <text
              x="16"
              y="98"
              fill="#475569"
              fontSize="12"
              fontFamily="'Inter', sans-serif"
            >
              {t.svgStep1Sub}
            </text>
            <line x1="16" y1="118" x2="260" y2="118" stroke="#E2E8F0" strokeWidth="1" />
            <text x="16" y="132" fill="#1E40AF" fontSize="11" fontWeight="600">
              Interviews · Travel · Work · Health
            </text>
          </g>

          {/* Connector 1 -> 2 */}
          <line
            x1={isRtl ? '652' : '308'}
            y1="95"
            x2={isRtl ? '626' : '334'}
            y2="95"
            stroke="#1E40AF"
            strokeWidth="2"
            markerEnd="url(#cue-arrow)"
          />

          {/* Step 2 Node */}
          <g transform="translate(342, 25)">
            <rect
              width="276"
              height="140"
              rx="10"
              fill="#FFFFFF"
              stroke="#1E40AF"
              strokeWidth="1.5"
            />
            <rect x="16" y="18" width="44" height="24" rx="6" fill="#FEF3C7" stroke="#FDE68A" />
            <text
              x="38"
              y="34"
              textAnchor="middle"
              fill="#B45309"
              fontSize="12"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              02
            </text>
            <text
              x="16"
              y="72"
              fill="#0F172A"
              fontSize="15"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {t.svgStep2Title}
            </text>
            <text
              x="16"
              y="98"
              fill="#475569"
              fontSize="12"
              fontFamily="'Inter', sans-serif"
            >
              {t.svgStep2Sub}
            </text>
            <line x1="16" y1="118" x2="260" y2="118" stroke="#E2E8F0" strokeWidth="1" />
            <text x="16" y="132" fill="#D97706" fontSize="11" fontWeight="600">
              YouTube Search · Speech · Self-Test
            </text>
          </g>

          {/* Connector 2 -> 3 */}
          <line
            x1={isRtl ? '334' : '626'}
            y1="95"
            x2={isRtl ? '308' : '652'}
            y2="95"
            stroke="#1E40AF"
            strokeWidth="2"
            markerEnd="url(#cue-arrow)"
          />

          {/* Step 3 Node */}
          <g transform={isRtl ? 'translate(24, 25)' : 'translate(660, 25)'}>
            <rect
              width="276"
              height="140"
              rx="10"
              fill="#FFFFFF"
              stroke="#E2E8F0"
              strokeWidth="1.5"
            />
            <rect x="16" y="18" width="44" height="24" rx="6" fill="#ECFDF5" stroke="#A7F3D0" />
            <text
              x="38"
              y="34"
              textAnchor="middle"
              fill="#059669"
              fontSize="12"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              03
            </text>
            <text
              x="16"
              y="72"
              fill="#0F172A"
              fontSize="15"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', sans-serif"
            >
              {t.svgStep3Title}
            </text>
            <text
              x="16"
              y="98"
              fill="#475569"
              fontSize="12"
              fontFamily="'Inter', sans-serif"
            >
              {t.svgStep3Sub}
            </text>
            <line x1="16" y1="118" x2="260" y2="118" stroke="#E2E8F0" strokeWidth="1" />
            <text x="16" y="132" fill="#059669" fontSize="11" fontWeight="600">
              WhatsApp · JSON · @media print
            </text>
          </g>
        </svg>
      </div>
    </figure>
  );
}
