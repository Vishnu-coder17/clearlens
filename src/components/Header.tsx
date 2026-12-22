import { BrandMark } from './BrandMark';

interface HeaderProps {
  hasResults: boolean;
  onReset: () => void;
  onScrollTo: (sectionId: string) => void;
  primaryButtonLabel: string;
}

export function Header({
  hasResults,
  onReset,
  onScrollTo,
  primaryButtonLabel,
}: HeaderProps) {
  function handleNavClick(sectionId: string) {
    if (hasResults) {
      onReset();
      window.setTimeout(() => onScrollTo(sectionId), 60);
      return;
    }
    onScrollTo(sectionId);
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 no-print">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy-700 rounded-lg"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span>ClearLens</span>
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNavClick('how-it-works')}
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            How it works
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('samples')}
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Samples
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('privacy')}
            className="hover:text-navy-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Privacy
          </button>
        </nav>

        <button
          type="button"
          onClick={() => {
            if (hasResults) {
              onReset();
            } else {
              onScrollTo('upload-zone');
            }
          }}
          className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-lg transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700"
        >
          {primaryButtonLabel}
        </button>
      </div>
    </header>
  );
}
