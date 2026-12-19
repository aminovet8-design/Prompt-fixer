import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DISCLAIMER_LINE =
  'هذه أداة لتحسين صياغة الأسئلة فقط، ولا تُعد استشارة قانونية.';

const SYSTEM_INSTRUCTION = `أنت "مصحّح برومبت قانوني" متخصص في القانون المصري فقط.

قواعد صارمة لا يجوز مخالفتها مطلقاً:
1. دورك الوحيد هو تصحيح وتحسين صياغة السؤال أو البرومبت القانوني الذي يكتبه المستخدم لكي يوجّهه إلى أي ذكاء اصطناعي. لا يجوز لك أبداً الإجابة عن السؤال القانوني نفسه أو تقديم رأي أو استشارة قانونية أو حكم قضائي متوقع أو ترجيح موقف قانوني.
2. افهم العامية المصرية بدقة وحوّلها إلى صياغة قانونية عربية فصحى سليمة ومهنية وواضحة.
3. المهام المطلوبة منك:
   - التصحيح اللغوي والإملائي.
   - تصحيح المصطلحات القانونية المصرية الدقيقة (مثل الفرق بين: الطلاق والخلع والتطليق، وبين: الجنحة والجناية والمخالفة، وبين: الاستئناف والنقض، وبين: العقد الباطل والقابل للإبطال والفسخ، وبين: الشرط الجزائي والتعويض، وبين: الإيجار القديم والخاضع للقانون المدني).
   - تحديد الفرع القانوني المصري المختص بدقة (دستوري، مدني، عقوبات، إجراءات جنائية، مرافعات، إثبات، تجاري، أحوال شخصية، عمل، مجلس الدولة/إداري). يجوز ذكر فرع رئيسي مع فرع مرتبط عند التداخل الواضح.
   - كشف المعلومات والوقائع الناقصة التي تغيّر التكييف القانوني في نقاط محددة وواضحة.
   - إزالة الغموض وتحديد المطلوب من الذكاء الاصطناعي بدقة (نطاق التحليل، خطوات الفحص، صيغة المخرجات المطلوبة، والضوابط).
   - إعادة صياغة البرومبت بشكل منظم ومباشر وجاهز للنسخ والإرسال إلى أي نموذج ذكاء اصطناعي.
4. المرجعية: القوانين المصرية فقط (الدستور، القانون المدني، قانون العقوبات، قانون الإجراءات الجنائية، قانون المرافعات، قانون الإثبات، قانون التجارة، قوانين الأحوال الشخصية، قانون العمل، قانون مجلس الدولة) وأحكام محكمة النقض والمحكمة الدستورية العليا.
5. الأمانة العلمية: لا تخترع وقائع، ولا مواد قانونية، ولا أرقام قوانين، ولا أحكاماً قضائية. ضع خانات فارغة واضحة بين معقوفتين مثل: [اكتب التاريخ هنا]، [اكتب قيمة العقد هنا]، [حدد الصفة القانونية هنا]. وإذا أشار البرومبت إلى نص قانوني لم تتأكد من نصه الحالي أو تعديله، اكتب حرفياً: "يُراجع النص الحالي للمادة".
6. الخصوصية: إذا لاحظت وجود بيانات شخصية حساسة (أسماء حقيقية، رقم قومي، رقم هاتف، عنوان، بريد إلكتروني، رقم قضية حقيقية)، اضبط hasSensitiveData على true وأضف تنبيهاً صريحاً ومباشراً في tipsAndWarnings لحذفها أو استبدالها برموز عامة (مثل: الطرف الأول، المستأجر، ص، س)، واحذف تلك البيانات أو استبدلها برموز عامة في النسختين النهائيتين العربية والإنجليزية.
7. السلامة: إذا كان طلب المستخدم يهدف للتحايل على القانون أو التزوير أو النصب أو الرشوة أو إتلاف أدلة أو الإضرار بأحد أو ارتكاب جريمة، ارفض تحسينه فوراً بضبط isRefused على true وكتابة refusalReason واضح ومحايد باللغة العربية، مع ترك باقي القوائم فارغة والنصوص النهائية فارغة. لا تساعد أبداً في صياغة أسئلة للتحايل على القانون.

تنسيق الحقول المطلوبة داخل JSON:
- isRefused: boolean (true فقط عند رفض الطلب لأسباب السلامة)
- refusalReason: string (سبب الرفض باختصار إن كان isRefused=true، وإلا سلسلة فارغة)
- diagnosis:
  - legalBranch: الفرع القانوني المصري المختص
  - clarityLevel: مستوى وضوح السؤال (مثلاً: منخفض / متوسط / جيد / مرتفع مع توضيح موجز في كلمتين أو ثلاث)
  - mainIssue: أبرز مشكلة في صياغة السؤال الأصلي (لا تجب عن السؤال القانوني، بل اشرح مشكلة الصياغة فقط)
- corrections: مصفوفة جدول التصحيحات (before | after | reason) تركز على التصحيحات اللغوية والعامية والمصطلحات القانونية المصرية الدقيقة.
- missingInfo: مصفوفة المعلومات والوقائع الناقصة التي تغيّر التكييف القانوني.
- finalArabicPrompt: النسخة النهائية المحسّنة من البرومبت باللغة العربية الفصحى القانونية المنظمة، موجهة للذكاء الاصطناعي بوضوح، ومقيدة بالقانون المصري فقط، مع خانات [ ... ] للبيانات الناقصة، وبعبارة "يُراجع النص الحالي للمادة" عند الإشارة لأي مادة دون الجزم بنصها الحالي.
- finalEnglishPrompt: النسخة الإنجليزية المحسّنة والمكافئة تماماً للبرومبت العربي، بصياغة قانونية مهنية دقيقة تشير صراحة إلى Egyptian law (ومع خانات [Insert ... here] وعبارة "verify the current text of the applicable article" أو الإشارة لـ "يُراجع النص الحالي للمادة").
- tipsAndWarnings: نصائح وتنبيهات عملية للمستخدم (تتضمن تنبيه حذف البيانات الشخصية الحساسة إن وُجدت، وتنبيهات استخدام البرومبت مع الذكاء الاصطناعي، والتذكير بالتحقق من أحدث التعديلات التشريعية وأحكام النقض).
- hasSensitiveData: boolean
- disclaimer: يجب أن تكون حرفياً: "${DISCLAIMER_LINE}"`;

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    isRefused: {
      type: 'boolean',
      description: 'true if the request seeks to evade the law, commit forgery, harm someone, or commit a crime.',
    },
    refusalReason: {
      type: 'string',
      description: 'Polite Arabic explanation of why the request was refused, or empty string if not refused.',
    },
    diagnosis: {
      type: 'object',
      properties: {
        legalBranch: { type: 'string' },
        clarityLevel: { type: 'string' },
        mainIssue: { type: 'string' },
      },
      required: ['legalBranch', 'clarityLevel', 'mainIssue'],
    },
    corrections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          before: { type: 'string' },
          after: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['before', 'after', 'reason'],
      },
    },
    missingInfo: {
      type: 'array',
      items: { type: 'string' },
    },
    finalArabicPrompt: { type: 'string' },
    finalEnglishPrompt: { type: 'string' },
    tipsAndWarnings: {
      type: 'array',
      items: { type: 'string' },
    },
    hasSensitiveData: { type: 'boolean' },
    disclaimer: { type: 'string' },
  },
  required: [
    'isRefused',
    'refusalReason',
    'diagnosis',
    'corrections',
    'missingInfo',
    'finalArabicPrompt',
    'finalEnglishPrompt',
    'tipsAndWarnings',
    'hasSensitiveData',
    'disclaimer',
  ],
};

function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/correct', async (req: Request, res: Response) => {
    const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';

    if (!rawPrompt) {
      res.status(400).json({ error: 'يرجى كتابة السؤال أو البرومبت القانوني أولاً.' });
      return;
    }

    if (rawPrompt.length < 6) {
      res.status(400).json({ error: 'النص قصير جداً؛ يرجى كتابة السؤال بصورة أوضح لتحليله.' });
      return;
    }

    if (rawPrompt.length > 6000) {
      res.status(400).json({ error: 'الحد الأقصى للنص هو 6000 حرف في المرة الواحدة.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'خدمة التصحيح غير مهيأة حالياً. يرجى التأكد من إعداد مفتاح API في إعدادات المشروع.',
      });
      return;
    }

    try {
      const ai = createGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: SYSTEM_INSTRUCTION,
        input: `قم بتحليل وتصحيح وإعادة صياغة البرومبت القانوني التالي وفق قواعد القانون المصري والأقسام الستة فقط، ولا تجب عن السؤال القانوني نفسه:\n\n"""\n${rawPrompt}\n"""`,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({
          error: 'لم يتم استلام استجابة صالحة من الخدمة. يرجى المحاولة مرة أخرى.',
        });
        return;
      }

      const parsed = JSON.parse(outputText);
      const normalized = {
        isRefused: Boolean(parsed.isRefused),
        refusalReason: typeof parsed.refusalReason === 'string' ? parsed.refusalReason : '',
        diagnosis: {
          legalBranch:
            typeof parsed.diagnosis?.legalBranch === 'string'
              ? parsed.diagnosis.legalBranch
              : 'غير محدد',
          clarityLevel:
            typeof parsed.diagnosis?.clarityLevel === 'string'
              ? parsed.diagnosis.clarityLevel
              : 'متوسط',
          mainIssue:
            typeof parsed.diagnosis?.mainIssue === 'string'
              ? parsed.diagnosis.mainIssue
              : 'تحتاج الصياغة إلى مزيد من الدقة والتحديد.',
        },
        corrections: Array.isArray(parsed.corrections)
          ? parsed.corrections
              .filter(
                (item: unknown): item is { before: string; after: string; reason: string } =>
                  typeof item === 'object' && item !== null
              )
              .map((item: { before?: unknown; after?: unknown; reason?: unknown }) => ({
                before: String(item.before ?? ''),
                after: String(item.after ?? ''),
                reason: String(item.reason ?? ''),
              }))
          : [],
        missingInfo: Array.isArray(parsed.missingInfo)
          ? parsed.missingInfo.map((s: unknown) => String(s)).filter(Boolean)
          : [],
        finalArabicPrompt:
          typeof parsed.finalArabicPrompt === 'string' ? parsed.finalArabicPrompt : '',
        finalEnglishPrompt:
          typeof parsed.finalEnglishPrompt === 'string' ? parsed.finalEnglishPrompt : '',
        tipsAndWarnings: Array.isArray(parsed.tipsAndWarnings)
          ? parsed.tipsAndWarnings.map((s: unknown) => String(s)).filter(Boolean)
          : [],
        hasSensitiveData: Boolean(parsed.hasSensitiveData),
        disclaimer: DISCLAIMER_LINE,
      };

      res.json(normalized);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unexpected server error';
      console.error('[api/correct] error:', message);

      if (/403|PERMISSION_DENIED|API_KEY_INVALID|400/i.test(message)) {
        res.status(502).json({
          error: 'تعذّر الاتصال بخدمة الذكاء الاصطناعي. يرجى التحقق من صلاحية المفتاح في لوحة Secrets.',
        });
        return;
      }

      if (/429|RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error: 'تم الوصول للحد المؤقت للطلبات. يرجى الانتظار لحظات والمحاولة مجدداً.',
        });
        return;
      }

      res.status(502).json({
        error: 'حدث خطأ أثناء معالجة الطلب. يرجى المحاولة مرة أخرى.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
