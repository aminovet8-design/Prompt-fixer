import { useMemo, useState } from 'react';
import { Trash2, Search, ArrowUpLeft, Clock } from 'lucide-react';
import {
  MAX_HISTORY_ITEMS,
  formatArabicDate,
  type HistoryEntry,
} from '../lib/legal';

interface HistoryViewProps {
  entries: HistoryEntry[];
  activeId: string | null;
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function HistoryView({
  entries,
  activeId,
  onSelect,
  onDelete,
  onClearAll,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState<string>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const availableBranches = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (!e.result.isRefused && e.result.diagnosis.legalBranch) {
        set.add(e.result.diagnosis.legalBranch);
      }
    });
    return Array.from(set);
  }, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (
        branchFilter !== 'all' &&
        entry.result.diagnosis.legalBranch !== branchFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        entry.originalPrompt.toLowerCase().includes(q) ||
        entry.result.diagnosis.legalBranch.toLowerCase().includes(q) ||
        entry.result.finalArabicPrompt.toLowerCase().includes(q)
      );
    });
  }, [entries, search, branchFilter]);

  return (
    <section
      aria-label="سجل آخر 20 عملية"
      className="flex flex-col gap-4"
    >
      <div className="bg-white border border-[#E2E6EA] rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F172A]">سجل العمليات</h2>
            <p className="text-xs text-[#64748B] tabular-nums mt-0.5">
              محفوظ محلياً على جهازك · {entries.length} / {MAX_HISTORY_ITEMS} عملية
            </p>
          </div>
          {entries.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap shrink-0"
            >
              مسح السجل
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClear(false);
                }}
                className="min-h-[40px] px-3 rounded-lg bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] transition-colors whitespace-nowrap"
              >
                تأكيد المسح
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[40px] px-3 rounded-lg bg-[#EEF1F3] text-[#0F172A] text-xs font-semibold hover:bg-[#E2E6EA] transition-colors whitespace-nowrap"
              >
                إلغاء
              </button>
            </div>
          )}
        </div>

        {entries.length > 0 && (
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#64748B] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث داخل السجل..."
                className="w-full min-h-[44px] rounded-xl bg-[#F8FAFB] border border-[#DCE1E6] pr-10 pl-4 text-sm text-[#0F172A] placeholder:text-[#7A8796] focus:bg-white focus:border-[#0F4C4C] focus:outline-none focus:ring-2 focus:ring-[#0F4C4C]/15"
              />
            </div>

            {availableBranches.length > 1 && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setBranchFilter('all')}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    branchFilter === 'all'
                      ? 'bg-[#0F4C4C] text-white'
                      : 'bg-[#EEF1F3] text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  الكل
                </button>
                {availableBranches.map((branch) => (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => setBranchFilter(branch)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      branchFilter === branch
                        ? 'bg-[#0F4C4C] text-white'
                        : 'bg-[#EEF1F3] text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {branch}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="bg-white border border-[#E2E6EA] rounded-2xl p-8 text-center flex flex-col items-center gap-2.5">
          <div className="w-11 h-11 rounded-xl bg-[#EEF1F3] text-[#64748B] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#0F172A]">
            السجل فارغ حالياً
          </p>
          <p className="text-xs text-[#64748B] max-w-xs leading-relaxed">
            تُحفظ هنا تلقائياً آخر 20 عملية تصحيح لتتمكن من استعادتها أو نسخها أو مشاركتها في أي وقت.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-[#E2E6EA] rounded-2xl p-6 text-center text-sm text-[#64748B]">
          لا توجد نتائج مطابقة للبحث.
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {filtered.map((entry) => {
            const isActive = entry.id === activeId;
            return (
              <li
                key={entry.id}
                className={`bg-white border rounded-2xl p-4 flex items-start gap-3 transition-colors ${
                  isActive
                    ? 'border-[#0F4C4C] bg-[#F4F8F8]'
                    : 'border-[#E2E6EA] hover:border-[#CBD5E1]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(entry)}
                  className="flex-1 min-w-0 text-right flex flex-col gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F4C4C] rounded-lg"
                >
                  <div className="flex items-center flex-wrap gap-x-2 gap-y-0.5 text-xs text-[#64748B] tabular-nums">
                    <span
                      className={`font-semibold ${
                        entry.result.isRefused
                          ? 'text-[#991B1B]'
                          : 'text-[#0F4C4C]'
                      }`}
                    >
                      {entry.result.isRefused
                        ? 'مرفوض للسلامة'
                        : entry.result.diagnosis.legalBranch}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatArabicDate(entry.createdAt)}</span>
                  </div>
                  <p className="text-sm font-medium text-[#0F172A] line-clamp-2 leading-relaxed">
                    {entry.originalPrompt}
                  </p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C4C] mt-0.5">
                    <span>عرض النتيجة</span>
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry.id)}
                  aria-label="حذف العملية من السجل"
                  className="min-h-[44px] min-w-[44px] shrink-0 rounded-xl flex items-center justify-center text-[#64748B] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
