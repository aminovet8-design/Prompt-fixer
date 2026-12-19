import { useState } from 'react';
import {
  Copy,
  Check,
  Share2,
  ShieldAlert,
  Ban,
} from 'lucide-react';
import {
  DISCLAIMER_LINE,
  formatFullResultText,
  getClarityTone,
  type LegalPromptResult,
} from '../lib/legal';
import { copyToClipboard, shareText } from '../lib/clipboard';

interface ResultSectionsProps {
  result: LegalPromptResult;
  originalPrompt: string;
  onNotify: (message: string) => void;
}

export function ResultSections({
  result,
  originalPrompt,
  onNotify,
}: ResultSectionsProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string, label: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      onNotify(`تم نسخ ${label}`);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } else {
      onNotify('تعذّر النسخ تلقائياً؛ يرجى تحديد النص ونسخه يدوياً.');
    }
  };

  const handleShare = async (title: string, text: string) => {
    const outcome = await shareText(title, text);
    if (outcome === 'shared') {
      onNotify('تمت مشاركة النص بنجاح');
    } else if (outcome === 'copied') {
      onNotify('تم نسخ النص للمشاركة');
    } else if (outcome === 'failed') {
      onNotify('تعذّرت المشاركة على هذا الجهاز.');
    }
  };

  if (result.isRefused) {
    return (
      <article
        aria-label="رفض الطلب لأسباب السلامة"
        className="bg-white border border-[#FECACA] rounded-2xl p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center shrink-0">
            <Ban className="w-5 h-5" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h2 className="text-lg font-bold text-[#991B1B]">
              تعذّر تحسين هذا الطلب
            </h2>
            <p className="text-sm text-[#475569] leading-relaxed">
              {result.refusalReason ||
                'تلتزم الأداة برفض تحسين أي طلب يهدف إلى التحايل على القانون أو التزوير أو الإضرار بالغير أو ارتكاب جريمة.'}
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-[#E2E6EA] text-xs text-[#64748B] leading-relaxed">
          {DISCLAIMER_LINE}
        </div>
      </article>
    );
  }

  const fullFormatted = formatFullResultText(result);
  const clarityTone = getClarityTone(result.diagnosis.clarityLevel);
  const clarityTextClass =
    clarityTone === 'high'
      ? 'text-[#0F4C4C]'
      : clarityTone === 'low'
        ? 'text-[#991B1B]'
        : 'text-[#8C6A32]';

  return (
    <article
      aria-label="نتيجة تصحيح البرومبت القانوني"
      className="flex flex-col gap-4"
    >
      {/* Result Actions Bar */}
      <div className="bg-white border border-[#E2E6EA] rounded-2xl p-3.5 sm:px-5 sm:py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2 className="text-base font-bold text-[#0F172A]">
            النتيجة المنظّمة (الأقسام الستة)
          </h2>
          <p className="text-xs text-[#64748B] truncate max-w-[260px] sm:max-w-sm">
            {originalPrompt}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleCopy('all', fullFormatted, 'الأقسام الستة كاملة')}
            className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-xl bg-[#0F4C4C] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#0B3A3A] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
          >
            {copiedKey === 'all' ? (
              <Check className="w-4 h-4" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
            <span>{copiedKey === 'all' ? 'تم النسخ' : 'نسخ الكل'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              handleShare('مصحّح البرومبت القانوني المصري', fullFormatted)
            }
            className="flex-1 sm:flex-initial min-h-[44px] px-4 rounded-xl bg-[#EEF1F3] text-[#0F172A] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#E2E6EA] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C]"
          >
            <Share2 className="w-4 h-4" />
            <span>مشاركة</span>
          </button>
        </div>
      </div>

      {/* Section 1: تشخيص سريع */}
      <section className="bg-white border border-[#E2E6EA] rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            <span className="font-mono text-xs text-[#8C6A32] ml-2 tabular-nums">1)</span>
            تشخيص سريع
          </h3>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="border-b sm:border-b-0 sm:border-l border-[#E2E6EA] pb-3 sm:pb-0 sm:pl-4">
            <dt className="text-xs text-[#64748B] mb-1">الفرع القانوني المختص</dt>
            <dd className="text-[15px] font-semibold text-[#0F172A]">
              {result.diagnosis.legalBranch}
            </dd>
          </div>
          <div className="border-b sm:border-b-0 border-[#E2E6EA] pb-3 sm:pb-0">
            <dt className="text-xs text-[#64748B] mb-1">مستوى وضوح السؤال</dt>
            <dd className={`text-[15px] font-semibold ${clarityTextClass}`}>
              {result.diagnosis.clarityLevel}
            </dd>
          </div>
        </dl>

        <div className="pt-3 border-t border-[#E2E6EA]">
          <p className="text-xs text-[#64748B] mb-1">أبرز مشكلة في الصياغة</p>
          <p className="text-sm text-[#1E293B] leading-relaxed">
            {result.diagnosis.mainIssue}
          </p>
        </div>
      </section>

      {/* Section 2: جدول التصحيحات */}
      <section className="bg-white border border-[#E2E6EA] rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            <span className="font-mono text-xs text-[#8C6A32] ml-2 tabular-nums">2)</span>
            جدول التصحيحات
          </h3>
          {result.corrections.length > 0 && (
            <span className="text-xs text-[#64748B] tabular-nums">
              {result.corrections.length} تعديلات
            </span>
          )}
        </div>

        {result.corrections.length === 0 ? (
          <p className="text-sm text-[#475569] leading-relaxed">
            لم تُرصد أخطاء لغوية أو مصطلحات قانونية تستدعي التعديل الجوهري.
          </p>
        ) : (
          <>
            {/* Desktop / Tablet Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E6EA] text-xs font-semibold text-[#64748B]">
                    <th className="py-2.5 pl-3 w-[28%]">قبل</th>
                    <th className="py-2.5 px-3 w-[32%]">بعد</th>
                    <th className="py-2.5 pr-3 w-[40%]">السبب</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF1F3] text-sm align-top">
                  {result.corrections.map((item, idx) => (
                    <tr key={`${idx}-${item.before.slice(0, 12)}`}>
                      <td className="py-3 pl-3 text-[#64748B] leading-relaxed">
                        {item.before}
                      </td>
                      <td className="py-3 px-3 font-medium text-[#0F4C4C] leading-relaxed">
                        {item.after}
                      </td>
                      <td className="py-3 pr-3 text-[#334155] leading-relaxed">
                        {item.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Comparison Rows */}
            <div className="sm:hidden flex flex-col divide-y divide-[#EEF1F3]">
              {result.corrections.map((item, idx) => (
                <div
                  key={`m-${idx}-${item.before.slice(0, 12)}`}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col gap-2 text-sm"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#64748B]">قبل</span>
                    <span className="text-[#475569] leading-relaxed">{item.before}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#0F4C4C]">بعد</span>
                    <span className="font-medium text-[#0F4C4C] leading-relaxed">{item.after}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] font-medium text-[#64748B]">السبب</span>
                    <span className="text-[#334155] leading-relaxed">{item.reason}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Section 3: المعلومات الناقصة */}
      <section className="bg-white border border-[#E2E6EA] rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F172A]">
            <span className="font-mono text-xs text-[#8C6A32] ml-2 tabular-nums">3)</span>
            المعلومات الناقصة
          </h3>
          {result.missingInfo.length > 0 && (
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  'missing',
                  result.missingInfo.map((item) => `- ${item}`).join('\n'),
                  'قائمة المعلومات الناقصة'
                )
              }
              className="min-h-[44px] px-3 rounded-lg text-xs font-semibold text-[#0F4C4C] hover:bg-[#EBF2F2] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedKey === 'missing' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'missing' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
          )}
        </div>

        {result.missingInfo.length === 0 ? (
          <p className="text-sm text-[#475569] leading-relaxed">
            الوقائع الأساسية مذكورة بصورة كافية مبدئياً.
          </p>
        ) : (
          <ul className="flex flex-col divide-y divide-[#EEF1F3]">
            {result.missingInfo.map((item, idx) => (
              <li
                key={`miss-${idx}`}
                className="py-2.5 first:pt-0 last:pb-0 flex items-start gap-2.5 text-sm text-[#1E293B] leading-relaxed"
              >
                <span className="font-mono text-xs text-[#8C6A32] mt-1 shrink-0 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section 4: النسخة النهائية المحسّنة (Arabic Code Block) */}
      <section className="bg-[#101A21] border border-[#1E2E39] rounded-2xl overflow-hidden text-[#F1F5F9]">
        <div className="px-4 sm:px-5 py-3 bg-[#17242D] border-b border-[#243642] flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-[15px] font-bold text-white truncate">
            <span className="font-mono text-xs text-[#D4B06A] ml-2 tabular-nums">4)</span>
            النسخة النهائية المحسّنة
          </h3>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                handleCopy('ar', result.finalArabicPrompt, 'البرومبت العربي المحسّن')
              }
              className="min-h-[40px] px-3 rounded-lg bg-[#0F4C4C] text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-[#156161] transition-colors whitespace-nowrap"
            >
              {copiedKey === 'ar' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'ar' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleShare('برومبت قانوني مصري محسّن', result.finalArabicPrompt)
              }
              aria-label="مشاركة النسخة العربية المحسّنة"
              className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <pre className="p-4 sm:p-5 text-sm leading-[1.85] whitespace-pre-wrap break-words font-sans text-[#E6EDF2] select-all">
          <code>{result.finalArabicPrompt}</code>
        </pre>
      </section>

      {/* Section 5: النسخة الإنجليزية المحسّنة (English Code Block LTR) */}
      <section className="bg-[#101A21] border border-[#1E2E39] rounded-2xl overflow-hidden text-[#F1F5F9]">
        <div className="px-4 sm:px-5 py-3 bg-[#17242D] border-b border-[#243642] flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-[15px] font-bold text-white truncate">
            <span className="font-mono text-xs text-[#D4B06A] ml-2 tabular-nums">5)</span>
            النسخة الإنجليزية المحسّنة
          </h3>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                handleCopy('en', result.finalEnglishPrompt, 'النسخة الإنجليزية المحسّنة')
              }
              className="min-h-[40px] px-3 rounded-lg bg-white/10 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-white/20 transition-colors whitespace-nowrap"
            >
              {copiedKey === 'en' ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedKey === 'en' ? 'تم النسخ' : 'نسخ'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                handleShare(
                  'Egyptian Legal Prompt (English)',
                  result.finalEnglishPrompt
                )
              }
              aria-label="مشاركة النسخة الإنجليزية المحسّنة"
              className="min-h-[40px] min-w-[40px] rounded-lg bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        <pre
          dir="ltr"
          className="p-4 sm:p-5 text-[13px] leading-[1.75] whitespace-pre-wrap break-words font-mono text-[#DCE6EE] text-left select-all"
        >
          <code>{result.finalEnglishPrompt}</code>
        </pre>
      </section>

      {/* Section 6: نصائح وتنبيهات */}
      <section
        className={`rounded-2xl border p-4 sm:p-5 flex flex-col gap-3.5 ${
          result.hasSensitiveData
            ? 'bg-[#F9F4E8] border-[#E5D7B8]'
            : 'bg-white border-[#E2E6EA]'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
            <span className="font-mono text-xs text-[#8C6A32] tabular-nums">6)</span>
            <span>نصائح وتنبيهات</span>
          </h3>
          {result.hasSensitiveData && (
            <span className="flex items-center gap-1 text-xs font-semibold text-[#8C6A32]">
              <ShieldAlert className="w-3.5 h-3.5" />
              بيانات حساسة مرصودة
            </span>
          )}
        </div>

        <ul className="flex flex-col divide-y divide-black/5">
          {result.tipsAndWarnings.map((tip, idx) => (
            <li
              key={`tip-${idx}`}
              className="py-2.5 first:pt-0 last:pb-0 text-sm text-[#1E293B] leading-relaxed"
            >
              {tip}
            </li>
          ))}
        </ul>
      </section>

      {/* Literal Required Closing Disclaimer */}
      <footer className="px-2 py-3 text-center">
        <p className="text-xs sm:text-[13px] font-medium text-[#475569] leading-relaxed">
          {DISCLAIMER_LINE}
        </p>
      </footer>
    </article>
  );
}
