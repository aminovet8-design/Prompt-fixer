export type LegalCategory =
  | 'auto'
  | 'civil'
  | 'criminal'
  | 'labor'
  | 'commercial'
  | 'family'
  | 'administrative';

export type DraftingTone = 'formal' | 'concise' | 'persuasive';

export type SectionKey =
  | 'roleAndContext'
  | 'taskAndObjective'
  | 'essentialFacts'
  | 'egyptianLegalFramework'
  | 'constraintsAndRules'
  | 'outputFormat';

export interface LegalPromptSections {
  roleAndContext: string;
  taskAndObjective: string;
  essentialFacts: string;
  egyptianLegalFramework: string;
  constraintsAndRules: string;
  outputFormat: string;
}

export interface CorrectedPromptResult {
  title: string;
  detectedBranch: string;
  summary: string;
  sections: LegalPromptSections;
  missingDetails: string[];
  generatedAt: string;
}

export interface HistoryItem {
  id: string;
  originalPrompt: string;
  requestedCategory: LegalCategory;
  tone: DraftingTone;
  result: CorrectedPromptResult;
  createdAt: string;
}

export interface SectionDefinition {
  key: SectionKey;
  index: string;
  title: string;
  shortTitle: string;
  hint: string;
}

export const SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    key: 'roleAndContext',
    index: '01',
    title: 'الدور والسياق القانوني',
    shortTitle: 'الدور والسياق',
    hint: 'تحديد الصفة المهنية المطلوبة والفرع القانوني المصري الحاكم للنزاع أو المعاملة.',
  },
  {
    key: 'taskAndObjective',
    index: '02',
    title: 'المهمة والهدف المطلوب',
    shortTitle: 'المهمة والهدف',
    hint: 'صياغة دقيقة ومباشرة للإجراء القانوني أو المستند المطلوب إعداده.',
  },
  {
    key: 'essentialFacts',
    index: '03',
    title: 'الوقائع والبيانات الجوهرية',
    shortTitle: 'الوقائع والبيانات',
    hint: 'تنظيم الوقائع المذكورة وإبراز البيانات الناقصة الواجب استكمالها قبل الإرسال.',
  },
  {
    key: 'egyptianLegalFramework',
    index: '04',
    title: 'النطاق والإطار التشريعي المصري',
    shortTitle: 'الإطار التشريعي',
    hint: 'تحديد القوانين واللوائح المصرية المرجعية الواجب الاسترشاد بها والتحقق من تعديلاتها.',
  },
  {
    key: 'constraintsAndRules',
    index: '05',
    title: 'القيود والضوابط التحريرية',
    shortTitle: 'القيود والضوابط',
    hint: 'ضوابط اللغة القانونية وعدم اختلاق أرقام مواد أو أحكام غير موثقة.',
  },
  {
    key: 'outputFormat',
    index: '06',
    title: 'صيغة المخرجات المقترحة',
    shortTitle: 'صيغة المخرجات',
    hint: 'الهيكل النهائي المطلوب للرد أو المسودة القانونية الجاهزة للمراجعة.',
  },
];

export const CATEGORY_OPTIONS: Array<{ id: LegalCategory; label: string }> = [
  { id: 'auto', label: 'تحديد تلقائي' },
  { id: 'civil', label: 'مدني وعقود' },
  { id: 'criminal', label: 'جنائي' },
  { id: 'labor', label: 'عمل وتأمينات' },
  { id: 'commercial', label: 'تجاري وشركات' },
  { id: 'family', label: 'أحوال شخصية' },
  { id: 'administrative', label: 'قضاء إداري' },
];

export const TONE_OPTIONS: Array<{ id: DraftingTone; label: string }> = [
  { id: 'formal', label: 'رسمية رصينة' },
  { id: 'concise', label: 'موجزة ومباشرة' },
  { id: 'persuasive', label: 'مرافعة وإقناع' },
];

export function assembleFullPrompt(result: CorrectedPromptResult): string {
  const header = `العنوان: ${result.title}\nالفرع القانوني: ${result.detectedBranch}\n`;
  const body = SECTION_DEFINITIONS.map(
    (def) => `${def.index}. ${def.title}:\n${result.sections[def.key].trim()}`
  ).join('\n\n');

  const missingBlock =
    result.missingDetails && result.missingDetails.length > 0
      ? `\n\nتنبيه استكمال البيانات:\n${result.missingDetails
          .map((item) => `- ${item}`)
          .join('\n')}`
      : '';

  return `${header}\n${body}${missingBlock}\n\nملاحظة مهنية: هذه الصياغة مخصصة لتحسين وتنظيم البرومبت القانوني وفق الإطار المصري، وتُراجع النصوص والمواد والمدد القانونية من مصادرها الرسمية قبل الاعتماد.`;
}

export function assembleSingleSection(
  def: SectionDefinition,
  content: string
): string {
  return `${def.index}. ${def.title}:\n${content.trim()}`;
}
