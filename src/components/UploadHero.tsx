import { useRef, useState, type DragEvent } from 'react';
import {
  ArrowRight,
  Camera,
  FileText,
  Globe,
  Lock,
  Scale,
  ShieldCheck,
  Stethoscope,
  Upload,
} from 'lucide-react';
import { SAMPLE_DOCUMENTS } from '../shared/samples';
import type { SampleDocument } from '../shared/types';
import { validateUploadFile } from '../shared/helpers';

const SAMPLE_IMAGES: Record<SampleDocument['id'], string> = {
  'medical-sample': '/src/assets/images/medical_sample_preview_1797948826312.jpg',
  'legal-sample': '/src/assets/images/legal_sample_preview_1797948828030.jpg',
};

interface UploadHeroProps {
  onSelectFile: (file: File, source: 'file' | 'camera') => void;
  onSelectSample: (sample: SampleDocument) => void;
  errorMessage: string | null;
  onClearError: () => void;
}

export function UploadHero({
  onSelectFile,
  onSelectSample,
  errorMessage,
  onClearError,
}: UploadHeroProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const activeError = validationError ?? errorMessage;

  function processPickedFile(file: File | undefined, source: 'file' | 'camera') {
    if (!file) return;
    setValidationError(null);
    onClearError();
    const check = validateUploadFile(file);
    if (!check.valid) {
      setValidationError(check.error ?? 'Unsupported file format.');
      return;
    }
    onSelectFile(file, source);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    processPickedFile(file, 'file');
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) setIsDragging(true);
  }

  function handleDragLeave(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  }

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* Hero Split */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Narrative Column */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <p className="text-xs sm:text-sm font-semibold text-navy-700">
                Medical &amp; legal document translator
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold text-navy-900 tracking-tight leading-[1.1]">
                Understand every word before you act.
              </h1>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Snap a prescription, lab report, lease, or contract. ClearLens turns dense jargon into plain everyday language, highlights risks, and maps out your next step in seconds.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-600">
              <span>English</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>தமிழ் / Tamil</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>हिन्दी / Hindi</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Español / Spanish</span>
            </div>

            <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-700">
              <div>
                <p className="font-semibold text-navy-900">Medical reports</p>
                <p className="text-slate-500 mt-0.5">Lab values &amp; daily Rx schedule</p>
              </div>
              <div>
                <p className="font-semibold text-navy-900">Legal contracts</p>
                <p className="text-slate-500 mt-0.5">Clause alerts &amp; reply drafts</p>
              </div>
              <div>
                <p className="font-semibold text-navy-900">Zero storage</p>
                <p className="text-slate-500 mt-0.5">In-memory processing only</p>
              </div>
            </div>
          </div>

          {/* Right Primary Upload Dropzone */}
          <div id="upload-zone" className="lg:col-span-6 flex flex-col justify-center scroll-mt-20">
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`bg-white border-2 border-dashed rounded-2xl p-6 sm:p-9 transition-colors shadow-sm flex flex-col justify-center ${
                isDragging
                  ? 'border-navy-700 bg-navy-50/70'
                  : 'border-slate-300 hover:border-navy-700/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                tabIndex={-1}
                accept="image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.webp,.heic,.heif"
                className="sr-only"
                aria-label="Upload document file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  processPickedFile(file, 'file');
                  e.target.value = '';
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                tabIndex={-1}
                accept="image/*"
                capture="environment"
                className="sr-only"
                aria-label="Capture document with camera"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  processPickedFile(file, 'camera');
                  e.target.value = '';
                }}
              />

              <div className="text-center space-y-3 mb-7">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-navy-50 text-navy-900 flex items-center justify-center">
                  <Upload className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-navy-900">
                  Upload or photograph a document
                </h2>
                <p className="text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Drop a PDF or photo here, or choose an option below. Works with handwritten prescriptions, lab panels, leases, and offers.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700"
                >
                  <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Camera Capture</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 text-sm font-semibold text-navy-900 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700"
                >
                  <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Upload File</span>
                </button>
              </div>

              <p className="text-center text-xs text-slate-500 mt-4 tabular-nums">
                Supports PDF, JPG, PNG, WebP, HEIC · Up to 10 MB
              </p>

              {activeError && (
                <div
                  role="alert"
                  className="mt-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900 flex items-start justify-between gap-3"
                >
                  <span>{activeError}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setValidationError(null);
                      onClearError();
                    }}
                    className="text-xs font-semibold text-red-800 hover:underline shrink-0 cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-600 text-center">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span className="text-balance">
                  <strong className="font-semibold text-navy-900">Zero-Storage Privacy:</strong>{' '}
                  Documents are analyzed in memory and never saved.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Try Sample Document Section */}
      <section id="samples" className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight">
              Try Sample Document
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Test ClearLens in one click with a realistic medical report or rental contract addendum.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {SAMPLE_DOCUMENTS.map((sample) => {
            const isMedical = sample.domain === 'MEDICAL';
            const Icon = isMedical ? Stethoscope : Scale;
            const imgPath = SAMPLE_IMAGES[sample.id];
            const imgFailed = brokenImages[sample.id];

            return (
              <article
                key={sample.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col hover:border-slate-300 transition-colors"
              >
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden relative">
                  {imgFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-navy-50 to-slate-100 text-navy-800 p-6 text-center">
                      <Icon className="w-10 h-10 opacity-80" aria-hidden="true" />
                      <span className="text-sm font-semibold">{sample.title}</span>
                    </div>
                  ) : (
                    <img
                      src={imgPath}
                      alt={
                        isMedical
                          ? 'Printed laboratory report and prescription on a pale slate desk'
                          : 'Printed residential rental contract with an optical glass paperweight'
                      }
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [sample.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-navy-800">
                        {sample.badgeText}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{sample.subtitle}</span>
                    </div>
                    <h3 className="text-lg font-bold text-navy-900">
                      {sample.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {sample.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectSample(sample)}
                    aria-label={`Try ${sample.badgeText}: ${sample.title}`}
                    className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto sm:self-start px-5 py-2.5 text-sm font-semibold text-white bg-navy-900 hover:bg-navy-800 rounded-xl transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy-700"
                  >
                    <span>Try Sample</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20"
      >
        <div className="border-t border-slate-200 pt-12 sm:pt-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight mb-8">
            Built for clarity when it matters most
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2.5">
              <p className="text-xs font-mono font-semibold text-navy-700 tabular-nums">
                01
              </p>
              <h3 className="text-base font-bold text-navy-900">
                Automatic domain detection
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Whether it is a blood panel, handwritten Rx, apartment lease, or job offer, ClearLens adapts its layout to show the schedule or clause comparisons you need.
              </p>
            </div>
            <div className="space-y-2.5">
              <p className="text-xs font-mono font-semibold text-navy-700 tabular-nums">
                02
              </p>
              <h3 className="text-base font-bold text-navy-900">
                Traffic-light clarity
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every finding is sorted into Critical Alerts, Things to Watch, and Standard items—each paired with exact document quotes so you can double-check every line.
              </p>
            </div>
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-navy-700 tabular-nums">
                <span>03</span>
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-navy-900">
                Multilingual bridge
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Translate the entire summary, medication timing, and follow-up questions between English, Tamil, Hindi, and Spanish in a single tap.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Reassurance Footer Band */}
      <section
        id="privacy"
        className="max-w-6xl mx-auto px-4 sm:px-6 scroll-mt-20"
      >
        <div className="bg-navy-900 text-white rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-navy-100 text-xs font-semibold">
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Zero-Storage Privacy</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
              Your documents never touch a database.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              ClearLens analyzes uploads strictly in temporary memory with server-side storage disabled. Close the tab and your file, text, and translations are gone immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              document
                .getElementById('upload-zone')
                ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }}
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 text-sm font-semibold text-navy-900 bg-white hover:bg-slate-100 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start md:self-center"
          >
            Scan a document
          </button>
        </div>
      </section>
    </div>
  );
}
