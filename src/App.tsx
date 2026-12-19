import { useCallback, useEffect, useState } from 'react';
import {
  FilePenLine,
  FileCheck2,
  History,
  Plus,
} from 'lucide-react';
import {
  DISCLAIMER_LINE,
  MAX_HISTORY_ITEMS,
  type HistoryEntry,
  type LegalPromptResult,
} from './lib/legal';
import { PromptEditor } from './components/PromptEditor';
import { ResultSections } from './components/ResultSections';
import { HistoryView } from './components/HistoryView';

const HISTORY_STORAGE_KEY = 'egypt_legal_prompt_history_v1';

type MobileTab = 'editor' | 'result' | 'history';
type DesktopView = 'workspace' | 'history';

function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch {
    // Ignore storage quota errors silently
  }
}

const GUIDE_SECTIONS = [
  { num: '1', title: 'تشخيص سريع', desc: 'الفرع القانوني المصري ومستوى الوضوح وأبرز مشكلة في الصياغة.' },
  { num: '2', title: 'جدول التصحيحات', desc: 'مقارنة دقيقة (قبل | بعد | السبب) للمصطلحات والعامية المصرية.' },
  { num: '3', title: 'المعلومات الناقصة', desc: 'نقاط واضحة بالوقائع التي تغيّر التكييف القانوني.' },
  { num: '4', title: 'النسخة النهائية المحسّنة', desc: 'برومبت عربي فصيح منظم داخل صندوق كود جاهز للنسخ.' },
  { num: '5', title: 'النسخة الإنجليزية المحسّنة', desc: 'مقابل إنجليزي قانوني دقيق موجّه للقانون المصري.' },
  { num: '6', title: 'نصائح وتنبيهات', desc: 'إرشادات الاستخدام وتنبيه حذف البيانات الشخصية الحساسة.' },
];

export default function App() {
  const [promptInput, setPromptInput] = useState('');
  const [activePrompt, setActivePrompt] = useState('');
  const [activeResult, setActiveResult] = useState<LegalPromptResult | null>(null);
  const [activeEntryId, setActiveEntryId] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('editor');
  const [desktopView, setDesktopView] = useState<DesktopView>('workspace');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleCorrect = async () => {
    const trimmed = promptInput.trim();
    if (trimmed.length < 6) {
      setError('يرجى كتابة السؤال أو البرومبت القانوني بوضوح (6 أحرف على الأقل).');
      return;
    }

    setError(null);
    setIsLoading(true);
    setDesktopView('workspace');

    try {
      const response = await fetch('/api/correct', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          typeof data?.error === 'string'
            ? data.error
            : 'حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مرة أخرى.';
        setError(message);
        return;
      }

      const result = data as LegalPromptResult;
      const newEntry: HistoryEntry = {
        id:
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
        originalPrompt: trimmed,
        result,
      };

      setActivePrompt(trimmed);
      setActiveResult(result);
      setActiveEntryId(newEntry.id);

      setHistory((prev) => {
        const next = [newEntry, ...prev].slice(0, MAX_HISTORY_ITEMS);
        saveHistory(next);
        return next;
      });

      setMobileTab('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('تعذّر الوصول إلى الخادم. تحقق من الاتصال وحاول مجدداً.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewPrompt = () => {
    setPromptInput('');
    setActivePrompt('');
    setActiveResult(null);
    setActiveEntryId(null);
    setError(null);
    setDesktopView('workspace');
    setMobileTab('editor');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectHistory = (entry: HistoryEntry) => {
    setPromptInput(entry.originalPrompt);
    setActivePrompt(entry.originalPrompt);
    setActiveResult(entry.result);
    setActiveEntryId(entry.id);
    setError(null);
    setDesktopView('workspace');
    setMobileTab('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteHistory = (id: string) => {
    setHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveHistory(next);
      return next;
    });
    if (activeEntryId === id) {
      setActiveEntryId(null);
    }
    showToast('تم حذف العملية من السجل');
  };

  const handleClearHistory = () => {
    setHistory([]);
    saveHistory([]);
    setActiveEntryId(null);
    showToast('تم مسح السجل بالكامل');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F8] text-[#0F172A]">
      {/* Compact Sticky Top Bar (Single Row, 3 Zones) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E2E6EA]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => {
              setDesktopView('workspace');
              setMobileTab('editor');
            }}
            className="font-display text-[15px] sm:text-lg font-bold text-[#0F4C4C] whitespace-nowrap shrink-0 truncate max-w-[230px] sm:max-w-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C] rounded"
          >
            مصحّح البرومبت القانوني المصري
          </button>

          <nav
            aria-label="التنقل الرئيسي"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#475569]"
          >
            <button
              type="button"
              onClick={() => setDesktopView('workspace')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                desktopView === 'workspace'
                  ? 'border-[#0F4C4C] text-[#0F4C4C] font-semibold'
                  : 'border-transparent hover:text-[#0F172A]'
              }`}
            >
              مساحة العمل
            </button>
            <button
              type="button"
              onClick={() => setDesktopView('history')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors tabular-nums ${
                desktopView === 'history'
                  ? 'border-[#0F4C4C] text-[#0F4C4C] font-semibold'
                  : 'border-transparent hover:text-[#0F172A]'
              }`}
            >
              السجل ({history.length})
            </button>
          </nav>

          <button
            type="button"
            onClick={handleNewPrompt}
            className="min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#0F4C4C] text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 hover:bg-[#0B3A3A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
          >
            <Plus className="w-4 h-4" />
            <span>جديد</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:py-8 lg:pb-12">
        {/* Desktop History View */}
        {desktopView === 'history' && (
          <div className="hidden lg:block max-w-3xl mx-auto">
            <HistoryView
              entries={history}
              activeId={activeEntryId}
              onSelect={handleSelectHistory}
              onDelete={handleDeleteHistory}
              onClearAll={handleClearHistory}
            />
          </div>
        )}

        {/* Desktop 2-Column Workspace */}
        <div
          className={
            desktopView === 'workspace'
              ? 'hidden lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start'
              : 'hidden'
          }
        >
          <div className="lg:col-span-5 lg:sticky lg:top-20">
            <PromptEditor
              value={promptInput}
              onChange={setPromptInput}
              onSubmit={handleCorrect}
              isLoading={isLoading}
              error={error}
              onDismissError={() => setError(null)}
            />
          </div>

          <div className="lg:col-span-7">
            {isLoading ? (
              <LoadingPlaceholder />
            ) : activeResult ? (
              <ResultSections
                result={activeResult}
                originalPrompt={activePrompt}
                onNotify={showToast}
              />
            ) : (
              <EmptyGuideState />
            )}
          </div>
        </div>

        {/* Mobile Tabbed View */}
        <div className="lg:hidden">
          {mobileTab === 'editor' && (
            <PromptEditor
              value={promptInput}
              onChange={setPromptInput}
              onSubmit={handleCorrect}
              isLoading={isLoading}
              error={error}
              onDismissError={() => setError(null)}
            />
          )}

          {mobileTab === 'result' && (
            <>
              {isLoading ? (
                <LoadingPlaceholder />
              ) : activeResult ? (
                <ResultSections
                  result={activeResult}
                  originalPrompt={activePrompt}
                  onNotify={showToast}
                />
              ) : (
                <EmptyGuideState
                  onGoToEditor={() => setMobileTab('editor')}
                />
              )}
            </>
          )}

          {mobileTab === 'history' && (
            <HistoryView
              entries={history}
              activeId={activeEntryId}
              onSelect={handleSelectHistory}
              onDelete={handleDeleteHistory}
              onClearAll={handleClearHistory}
            />
          )}
        </div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone, Compact h-14) */}
      <nav
        aria-label="تنقل الموبايل"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2E6EA] pb-safe"
      >
        <div className="grid grid-cols-3 h-14">
          <button
            type="button"
            onClick={() => setMobileTab('editor')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              mobileTab === 'editor' ? 'text-[#0F4C4C]' : 'text-[#64748B]'
            }`}
          >
            <FilePenLine className="w-5 h-5" />
            <span className="text-[11px] font-semibold">المحرر</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('result')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              mobileTab === 'result' ? 'text-[#0F4C4C]' : 'text-[#64748B]'
            }`}
          >
            <FileCheck2 className="w-5 h-5" />
            <span className="text-[11px] font-semibold">النتيجة</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileTab('history')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors tabular-nums ${
              mobileTab === 'history' ? 'text-[#0F4C4C]' : 'text-[#64748B]'
            }`}
          >
            <History className="w-5 h-5" />
            <span className="text-[11px] font-semibold">
              السجل ({history.length})
            </span>
          </button>
        </div>
      </nav>

      {/* Non-intrusive Feedback Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#0F172A] text-white text-xs sm:text-sm font-medium shadow-lg whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function EmptyGuideState({ onGoToEditor }: { onGoToEditor?: () => void }) {
  return (
    <section
      aria-label="الأقسام الستة للمخرج"
      className="bg-white border border-[#E2E6EA] rounded-2xl p-5 sm:p-6 flex flex-col gap-5"
    >
      <div className="flex flex-col gap-1.5">
        <h2 className="text-lg font-bold text-[#0F172A]">
          الأقسام الستة الثابتة في كل تصحيح
        </h2>
        <p className="text-sm text-[#475569] leading-relaxed">
          بعد إدخال سؤالك أو اختيار مثال جاهز، ستظهر هنا النتيجة المنظمة بالكامل مع أزرار النسخ والمشاركة والحفظ التلقائي في السجل.
        </p>
      </div>

      <ol className="flex flex-col divide-y divide-[#EEF1F3]">
        {GUIDE_SECTIONS.map((sec) => (
          <li
            key={sec.num}
            className="py-3 first:pt-1 last:pb-1 flex items-start gap-3"
          >
            <span className="font-mono text-xs text-[#8C6A32] mt-1 shrink-0 tabular-nums">
              {sec.num})
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold text-[#0F172A]">
                {sec.title}
              </span>
              <span className="text-xs text-[#64748B] leading-relaxed">
                {sec.desc}
              </span>
            </div>
          </li>
        ))}
      </ol>

      {onGoToEditor && (
        <button
          type="button"
          onClick={onGoToEditor}
          className="w-full min-h-[48px] rounded-xl bg-[#0F4C4C] text-white text-sm font-semibold hover:bg-[#0B3A3A] transition-colors"
        >
          ابدأ بكتابة سؤالك
        </button>
      )}

      <p className="pt-3 border-t border-[#E2E6EA] text-xs text-[#64748B] text-center">
        {DISCLAIMER_LINE}
      </p>
    </section>
  );
}

function LoadingPlaceholder() {
  return (
    <div
      aria-busy="true"
      aria-label="جارٍ تحليل وصياغة البرومبت"
      className="flex flex-col gap-4"
    >
      <div className="bg-white border border-[#E2E6EA] rounded-2xl p-5 flex flex-col gap-3">
        <div className="h-4 w-32 rounded bg-[#E2E6EA] animate-pulse" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-10 rounded-lg bg-[#EEF1F3] animate-pulse" />
          <div className="h-10 rounded-lg bg-[#EEF1F3] animate-pulse" />
        </div>
        <div className="h-4 w-3/4 rounded bg-[#EEF1F3] animate-pulse" />
      </div>
      <div className="bg-white border border-[#E2E6EA] rounded-2xl p-5 flex flex-col gap-3">
        <div className="h-4 w-40 rounded bg-[#E2E6EA] animate-pulse" />
        <div className="h-14 rounded-lg bg-[#EEF1F3] animate-pulse" />
        <div className="h-14 rounded-lg bg-[#EEF1F3] animate-pulse" />
      </div>
      <div className="bg-[#101A21] rounded-2xl p-5 flex flex-col gap-2.5">
        <div className="h-4 w-44 rounded bg-white/15 animate-pulse" />
        <div className="h-3.5 w-full rounded bg-white/10 animate-pulse" />
        <div className="h-3.5 w-5/6 rounded bg-white/10 animate-pulse" />
        <div className="h-3.5 w-2/3 rounded bg-white/10 animate-pulse" />
      </div>
    </div>
  );
}
