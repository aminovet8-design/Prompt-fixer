export const DISCLAIMER_LINE =
  'هذه أداة لتحسين صياغة الأسئلة فقط، ولا تُعد استشارة قانونية.';

export const MAX_HISTORY_ITEMS = 20;

export const LEGAL_BRANCHES = [
  'دستوري',
  'مدني',
  'عقوبات',
  'إجراءات جنائية',
  'مرافعات',
  'إثبات',
  'تجاري',
  'أحوال شخصية',
  'عمل',
  'مجلس الدولة/إداري',
] as const;

export interface CorrectionItem {
  before: string;
  after: string;
  reason: string;
}

export interface Diagnosis {
  legalBranch: string;
  clarityLevel: string;
  mainIssue: string;
}

export interface LegalPromptResult {
  isRefused: boolean;
  refusalReason: string;
  diagnosis: Diagnosis;
  corrections: CorrectionItem[];
  missingInfo: string[];
  finalArabicPrompt: string;
  finalEnglishPrompt: string;
  tipsAndWarnings: string[];
  hasSensitiveData: boolean;
  disclaimer: string;
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  originalPrompt: string;
  result: LegalPromptResult;
}

export interface SensitiveMatch {
  type: 'national_id' | 'phone' | 'email';
  label: string;
  count: number;
}

export interface ExamplePrompt {
  id: string;
  title: string;
  branch: string;
  text: string;
}

export const EXAMPLE_PROMPTS: ExamplePrompt[] = [
  {
    id: 'rent',
    title: 'فسخ عقد إيجار',
    branch: 'مدني',
    text: 'أنا مأجر شقة بعقد قديم من سنة 1990 والمستأجر مبيدفعش الإيجار بقاله 4 شهور وعاوز أبطل العقد وأطرده، أعمل إيه؟',
  },
  {
    id: 'khula',
    title: 'طلاق وخلع',
    branch: 'أحوال شخصية',
    text: 'عاوزة أعرف الفرق لو رفعت طلاق للضرر ولا خلع وهل هضيع نفقة العدة والمؤخر بتاعي؟',
  },
  {
    id: 'check',
    title: 'شيك مرتد',
    branch: 'عقوبات / تجاري',
    text: 'واحد اداني شيك وطلع من غير رصيد في البنك، دي جناية ولا مخالفة؟ وإزاي أستأنف أو أعمل نقض لو المحكمة رفضت؟',
  },
  {
    id: 'labor',
    title: 'فصل من العمل',
    branch: 'عمل',
    text: 'صاحب الشغل طردني فجأة من غير إنذار بعد 5 سنين شغل وأنا عندي عقد محدد المدة، إيه حقي القانوني؟',
  },
];

const EGYPTIAN_NATIONAL_ID_REGEX = /(?<!\d)[23]\d{13}(?!\d)/g;
const EGYPTIAN_PHONE_REGEX = /(?<!\d)(?:\+?20|0)?1[0125]\d{8}(?!\d)/g;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export function detectSensitiveData(text: string): SensitiveMatch[] {
  const matches: SensitiveMatch[] = [];

  const nationalIds = text.match(EGYPTIAN_NATIONAL_ID_REGEX);
  if (nationalIds && nationalIds.length > 0) {
    matches.push({
      type: 'national_id',
      label: 'رقم قومي',
      count: nationalIds.length,
    });
  }

  const phones = text.match(EGYPTIAN_PHONE_REGEX);
  if (phones && phones.length > 0) {
    matches.push({
      type: 'phone',
      label: 'رقم هاتف',
      count: phones.length,
    });
  }

  const emails = text.match(EMAIL_REGEX);
  if (emails && emails.length > 0) {
    matches.push({
      type: 'email',
      label: 'بريد إلكتروني',
      count: emails.length,
    });
  }

  return matches;
}

export function redactSensitiveData(text: string): string {
  return text
    .replace(EGYPTIAN_NATIONAL_ID_REGEX, '[رقم قومي محذوف]')
    .replace(EGYPTIAN_PHONE_REGEX, '[رقم هاتف محذوف]')
    .replace(EMAIL_REGEX, '[بريد إلكتروني محذوف]');
}

export function formatFullResultText(result: LegalPromptResult): string {
  if (result.isRefused) {
    return [
      'تعذّر تحسين هذا الطلب',
      result.refusalReason,
      '',
      DISCLAIMER_LINE,
    ].join('\n');
  }

  const correctionsTable =
    result.corrections.length > 0
      ? [
          '| قبل | بعد | السبب |',
          '| --- | --- | --- |',
          ...result.corrections.map(
            (c) =>
              `| ${escapePipe(c.before)} | ${escapePipe(c.after)} | ${escapePipe(c.reason)} |`
          ),
        ].join('\n')
      : 'لا توجد تصحيحات جوهرية مطلوبة.';

  const missingBullets =
    result.missingInfo.length > 0
      ? result.missingInfo.map((item) => `- ${item}`).join('\n')
      : '- لا توجد معلومات ناقصة جوهرية.';

  const tipsBullets =
    result.tipsAndWarnings.length > 0
      ? result.tipsAndWarnings.map((item) => `- ${item}`).join('\n')
      : '- يُراعى مراجعة النص النهائي وتعبئة جميع الخانات بين القوسين قبل إرساله.';

  return [
    '1) تشخيص سريع',
    `- الفرع القانوني: ${result.diagnosis.legalBranch}`,
    `- مستوى وضوح السؤال: ${result.diagnosis.clarityLevel}`,
    `- أبرز مشكلة: ${result.diagnosis.mainIssue}`,
    '',
    '2) جدول التصحيحات',
    correctionsTable,
    '',
    '3) المعلومات الناقصة',
    missingBullets,
    '',
    '4) النسخة النهائية المحسّنة',
    '```text',
    result.finalArabicPrompt,
    '```',
    '',
    '5) النسخة الإنجليزية المحسّنة',
    '```text',
    result.finalEnglishPrompt,
    '```',
    '',
    '6) نصائح وتنبيهات',
    tipsBullets,
    '',
    DISCLAIMER_LINE,
  ].join('\n');
}

function escapePipe(value: string): string {
  return value.replace(/\|/g, '/').replace(/\n/g, ' ').trim();
}

export function formatArabicDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function getClarityTone(level: string): 'high' | 'medium' | 'low' {
  if (level.includes('عالي') || level.includes('مرتفع') || level.includes('واضح')) {
    return 'high';
  }
  if (level.includes('منخفض') || level.includes('ضعيف') || level.includes('غامض')) {
    return 'low';
  }
  return 'medium';
}
