interface AdSenseSlotProps {
  slotId: string;
  variant?: 'horizontal' | 'rectangle';
}

export function AdSenseSlot({ slotId, variant = 'horizontal' }: AdSenseSlotProps) {
  const heightClass = variant === 'rectangle' ? 'min-h-[250px]' : 'min-h-[120px]';

  return (
    <aside
      aria-label="Advertisement slot"
      data-adsense-client="ca-pub-4319665628083464"
      data-adsense-slot={slotId}
      className={`print:hidden w-full bg-white border border-[#E2E8F0] rounded-xl flex items-center justify-center px-4 py-3 ${heightClass}`}
    >
      {/* Google AdSense reserved container (ca-pub-4319665628083464) — fixed min-height prevents CLS */}
      <div className="w-full text-center">
        <ins
          className="adsbygoogle block"
          style={{ display: 'block', minHeight: variant === 'rectangle' ? '220px' : '90px' }}
          data-ad-client="ca-pub-4319665628083464"
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
