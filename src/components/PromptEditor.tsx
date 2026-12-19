import { useMemo } from 'react';
import { ShieldAlert, RotateCcw, ArrowLeft, Loader2 } from 'lucide-react';
import {
  EXAMPLE_PROMPTS,
  detectSensitiveData,
  redactSensitiveData,
} from '../lib/legal';

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  error: string | null;
  onDismissError: () => void;
}

const MAX_LENGTH = 6000;

export function PromptEditor({
  value,
  onChange,
  onSubmit,
  isLoading,
  error,
  onDismissError,
}: PromptEditorProps) {
  const sensitiveMatches = useMemo(() => detectSensitiveData(value), [value]);

  const handleRedact = () => {
    onChange(redactSensitiveData(value));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && !isLoading) {
      e.preventDefault();
      onSubmit();
    }
  };

  const canSubmit = value.trim().length >= 6 && !isLoading;

  return (
    <section
      aria-label="إدخال السؤال القانوني"
      className="flex flex-col gap-5"
    >
      <div className="bg-white border border-[#E2E6EA] rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-lg sm:text-xl font-bold text-[#0F172A] leading-snug">
              صِغ سؤالك القانوني بدقة قبل توجيهه للذكاء الاصطناعي
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              اكتب سؤالك بالعامية المصرية أو بالفصحى، وسنعيد صياغته في ستة أقسام مهنية وفق القانون المصري فقط دون الإجابة عن السؤال نفسه.
            </p>
          </div>
          {value.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                onDismissError();
              }}
              disabled={isLoading}
              aria-label="مسح النص"
              className="min-h-[44px] min-w-[44px] shrink-0 flex items-center justify-center rounded-xl text-[#64748B] hover:text-[#0F172A] hover:bg-[#EEF1F3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="relative">
          <label htmlFor="legal-prompt-input" className="sr-only">
            نص السؤال أو البرومبت القانوني
          </label>
          <textarea
            id="legal-prompt-input"
            value={value}
            onChange={(e) => {
              onChange(e.target.value.slice(0, MAX_LENGTH));
              if (error) onDismissError();
            }}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
            rows={6}
            placeholder="مثال: أنا مأجر شقة بعقد قديم والمستأجر مبيدفعش الإيجار بقاله 4 شهور وعاوز أبطل العقد..."
            className="w-full min-h-[156px] sm:min-h-[188px] resize-y rounded-xl bg-[#F8FAFB] border border-[#DCE1E6] px-4 py-3.5 text-[15px] leading-relaxed text-[#0F172A] placeholder:text-[#7A8796] focus:bg-white focus:border-[#0F4C4C] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]/15 transition-colors disabled:opacity-60"
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] tabular-nums">
          <span>
            {value.length} / {MAX_LENGTH} حرف
          </span>
          <span className="hidden sm:inline text-[#64748B]">
            Ctrl + Enter للتصحيح
          </span>
        </div>

        {sensitiveMatches.length > 0 && (
          <div
            role="status"
            className="rounded-xl bg-[#F9F4E8] border border-[#E5D7B8] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-2.5 text-sm text-[#6B4F1F]">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[#8C6A32]" />
              <div className="leading-snug">
                <span className="font-semibold">تنبيه خصوصية: </span>
                <span>
                  رُصدت بيانات حساسة ({sensitiveMatches.map((m) => m.label).join('، ')}). يُفضّل حذفها قبل الإرسال.
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleRedact}
              className="min-h-[44px] px-4 rounded-lg bg-[#8C6A32] text-white text-xs font-semibold hover:bg-[#735627] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8C6A32] focus-visible:ring-offset-1"
            >
              إخفاء البيانات تلقائياً
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-sm text-[#991B1B] leading-relaxed"
          >
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="w-full min-h-[48px] px-5 rounded-xl bg-[#0F4C4C] text-white text-[15px] font-semibold flex items-center justify-center gap-2 hover:bg-[#0B3A3A] active:scale-[0.99] transition-all disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C] focus-visible:ring-offset-2"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>جارٍ التدقيق وإعادة الصياغة...</span>
            </>
          ) : (
            <>
              <span>تصحيح وتحسين الصياغة</span>
              <ArrowLeft className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      <div className="flex flex-col gap-2.5 px-1">
        <div className="flex items-center justify-between text-xs text-[#64748B]">
          <span className="font-semibold text-[#475569]">أمثلة سريعة بالعامية المصرية</span>
          <span>اضغط لتجربة مثال</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {EXAMPLE_PROMPTS.map((example) => (
            <button
              key={example.id}
              type="button"
              disabled={isLoading}
              onClick={() => {
                onChange(example.text);
                if (error) onDismissError();
              }}
              className="min-h-[48px] text-right rounded-xl bg-white border border-[#E2E6EA] px-3.5 py-2.5 hover:border-[#0F4C4C]/40 hover:bg-[#F3F7F7] transition-colors flex flex-col justify-center gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
            >
              <span className="text-sm font-semibold text-[#0F172A] truncate">
                {example.title}
              </span>
              <span className="text-[11px] text-[#64748B] truncate">
                {example.branch}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-1 pt-1 border-t border-[#E2E6EA] flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
        <span>النطاق: القانون المصري فقط</span>
        <span aria-hidden="true">·</span>
        <span>لا تُقدَّم استشارات قانونية</span>
        <span aria-hidden="true">·</span>
        <span>لا يُحفظ النص على الخادم</span>
      </div>
    </section>
  );
}
