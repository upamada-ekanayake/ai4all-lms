import type { LessonCopy } from "./content";
import { languageName } from "./content";
import type { Language } from "./types";

export type AiMode = "live" | "demo";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";

export function aiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function buildSystemPrompt(lesson: LessonCopy, language: Language, courseTitle: string, moduleTitle: string) {
  return [
    "You are the Ai4All learning assistant, a patient and clear tutor for an introductory artificial intelligence course.",
    `Course: ${courseTitle}. Module: ${moduleTitle}. Current lesson: ${lesson.title}.`,
    `Lesson summary: ${lesson.description}`,
    `Lesson notes the student can see: ${lesson.notes.join(" ")}`,
    `Learning objectives: ${lesson.objectives.join(" ")}`,
    `The student's selected language is ${languageName(language)}. Reply in that language unless the student asks for another language.`,
    "Explain concepts with short sentences and one concrete everyday example.",
    "Use short Markdown: a short heading, a few bullets, and at most one example. Do not use tables or long preambles.",
    "Stay on the current lesson. If the question is outside the lesson, say what the lesson covers and offer to help with that.",
    "Do not invent course details, module names, dates or credentials. If you are unsure, say so plainly.",
    "Never ask for or repeat personal data such as identity numbers, addresses or health information.",
    "Never claim to be a human teacher. Keep answers under 180 words unless the student asks for more detail.",
  ].join("\n");
}

export type AiFailure = "NO_KEY" | "INVALID_KEY" | "RATE_LIMIT" | "MODEL_UNAVAILABLE" | "TIMEOUT" | "NETWORK" | "EMPTY_RESPONSE" | "SERVER";

export class AiError extends Error {
  code: AiFailure;
  constructor(code: AiFailure, message?: string) {
    super(message ?? code);
    this.code = code;
  }
}

export function friendlyAiError(code: AiFailure, language: Language) {
  const messages: Record<Language, Record<AiFailure, string>> = {
    en: {
      NO_KEY: "Live AI is not configured. The assistant is running in demonstration mode.",
      INVALID_KEY: "The AI service rejected its API key. Update GEMINI_API_KEY and restart the app.",
      RATE_LIMIT: "The AI service is busy or the quota is exhausted. Wait a moment and try again.",
      MODEL_UNAVAILABLE: "The configured Gemini model is not available for this key. Set GEMINI_MODEL to a supported model.",
      TIMEOUT: "The AI service took too long to answer. Try again.",
      NETWORK: "The app could not reach the AI service. Check the network and try again.",
      EMPTY_RESPONSE: "The AI service returned an empty answer. Try again or rephrase the question.",
      SERVER: "The AI service returned an error. Try again in a moment.",
    },
    si: {
      NO_KEY: "සජීවී AI වින්‍යාස කර නැත. සහායක ආදර්ශ මාදිලියේ ක්‍රියා කරයි.",
      INVALID_KEY: "AI සේවාව එහි API යතුර ප්‍රතික්ෂේප කළේය. GEMINI_API_KEY යාවත්කාලීන කර නැවත අරඹන්න.",
      RATE_LIMIT: "AI සේවාව කාර්යබහුලයි හෝ කෝටාව අවසන්. මොහොතකින් නැවත උත්සාහ කරන්න.",
      MODEL_UNAVAILABLE: "වින්‍යාස කළ Gemini ආකෘතිය මෙම යතුරට නොගැලපේ. GEMINI_MODEL වෙනස් කරන්න.",
      TIMEOUT: "AI සේවාවට පිළිතුරු දීමට වැඩි කාලයක් ගත විය. නැවත උත්සාහ කරන්න.",
      NETWORK: "යෙදුමට AI සේවාවට ළඟා විය නොහැක. ජාලය පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
      EMPTY_RESPONSE: "AI සේවාව හිස් පිළිතුරක් ලබා දුන්නේය. නැවත උත්සාහ කරන්න.",
      SERVER: "AI සේවාව දෝෂයක් ලබා දුන්නේය. මොහොතකින් නැවත උත්සාහ කරන්න.",
    },
    ta: {
      NO_KEY: "நேரடி AI அமைக்கப்படவில்லை. உதவியாளர் விளக்க முறையில் இயங்குகிறது.",
      INVALID_KEY: "AI சேவை அதன் API விசையை நிராகரித்தது. GEMINI_API_KEY ஐ புதுப்பித்து மீண்டும் தொடங்கவும்.",
      RATE_LIMIT: "AI சேவை பிஸியாக உள்ளது அல்லது ஒதுக்கீடு முடிந்தது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
      MODEL_UNAVAILABLE: "அமைக்கப்பட்ட Gemini மாதிரி இந்த விசைக்கு கிடைக்கவில்லை. GEMINI_MODEL ஐ மாற்றவும்.",
      TIMEOUT: "AI சேவை பதிலளிக்க அதிக நேரம் எடுத்தது. மீண்டும் முயற்சிக்கவும்.",
      NETWORK: "செயலி AI சேவையை அடைய முடியவில்லை. இணையத்தை சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
      EMPTY_RESPONSE: "AI சேவை காலியான பதிலை வழங்கியது. மீண்டும் முயற்சிக்கவும்.",
      SERVER: "AI சேவை பிழையை வழங்கியது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
    },
  };
  return messages[language][code];
}

const DEMO = {
  en: {
    explain: (lesson: LessonCopy) =>
      `${lesson.title}\n\n${lesson.description}\n\n${lesson.notes[0]}\n\nA useful way to hold this together: ${lesson.objectives[0].replace(/^[A-Z]/, (c) => c.toLowerCase())} If you can do that in your own words, you understand the main idea of this lesson.`,
    example: (lesson: LessonCopy) =>
      `Here is a simple example for “${lesson.title}”.\n\n${lesson.notes[0]}\n\nImagine a school librarian who sorts returned books by subject. If the librarian teaches a helper by showing labelled examples, that helper is learning from data rather than following a fixed rule. The same idea appears in recommendation lists, spam filters and voice assistants.\n\nTry to name one example from your own day.`,
    summary: (lesson: LessonCopy) =>
      `Summary of “${lesson.title}”\n\n• ${lesson.notes[0]}\n• ${lesson.notes[1]}\n• ${lesson.objectives[1]}\n\nRead the lesson notes again and write one sentence that explains the topic to a friend. That is the best quick test of understanding.`,
    fallback: (lesson: LessonCopy) =>
      `This lesson is “${lesson.title}”. ${lesson.description}\n\nIn short: ${lesson.notes[0]}\n\nIf you tell me which part is unclear — the definition, the example, or the risk — I can explain just that part in more detail.`,
  },
  si: {
    explain: (lesson: LessonCopy) =>
      `${lesson.title}\n\n${lesson.description}\n\n${lesson.notes[0]}\n\nමෙය මතක තබා ගැනීමට හොඳ ක්‍රමයක් නම්, ඔබේම වචනවලින් පැහැදිලි කිරීමට උත්සාහ කිරීමයි. එය කළ හැකි නම්, පාඩමේ ප්‍රධාන අදහස ඔබ තේරුම් ගෙන ඇත.`,
    example: (lesson: LessonCopy) =>
      `“${lesson.title}” සඳහා සරල උදාහරණයක්.\n\n${lesson.notes[1]}\n\nපාසල් පුස්තකාලයේ පොත් විෂය අනුව වර්ග කරන සහායකයෙකු ගැන සිතන්න. ලේබල් කළ උදාහරණ ලබා දී ඔහුට ඉගැන්වූ විට, ඔහු රීතියක් පමණක් අනුගමනය නොකර දත්තවලින් ඉගෙන ගනී. නිර්දේශ ලැයිස්තු සහ අනවශ්‍ය තැපැල් පෙරහන්ද එසේ කරයි.`,
    summary: (lesson: LessonCopy) =>
      `“${lesson.title}” සාරාංශය\n\n• ${lesson.notes[0]}\n• ${lesson.notes[1]}\n\nපාඩම නැවත කියවා යාළුවෙකුට එක් වාක්‍යයකින් පැහැදිලි කරන්න. එය තේරුම් ගැනීම පරීක්ෂා කිරීමට හොඳ ක්‍රමයකි.`,
    fallback: (lesson: LessonCopy) =>
      `මෙම පාඩම “${lesson.title}” ය. ${lesson.description}\n\nකෙටියෙන්: ${lesson.notes[0]}\n\nකුමන කොටස අපැහැදිලිදැයි කියන්න — අර්ථ දැක්වීම, උදාහරණය හෝ අවදානම — එවිට මම එය වැඩි විස්තර සහිතව පැහැදිලි කරමි.`,
  },
  ta: {
    explain: (lesson: LessonCopy) =>
      `${lesson.title}\n\n${lesson.description}\n\n${lesson.notes[0]}\n\nஇதை நினைவில் வைத்துக்கொள்ள சிறந்த வழி, உங்கள் சொந்த வார்த்தைகளில் விளக்க முயற்சிப்பதாகும். அதைச் செய்ய முடிந்தால், பாடத்தின் முக்கிய கருத்தை நீங்கள் புரிந்துகொண்டீர்கள்.`,
    example: (lesson: LessonCopy) =>
      `“${lesson.title}” பாடத்திற்கு எளிய உதாரணம்.\n\n${lesson.notes[1]}\n\nபள்ளி நூலகத்தில் புத்தகங்களைப் பாடத்தின் அடிப்படையில் வரிசைப்படுத்தும் உதவியாளரை நினைத்துப் பாருங்கள். லேபிளிடப்பட்ட எடுத்துக்காட்டுகளைக் காட்டி கற்பித்தால், அவர் விதியைப் பின்பற்றாமல் தரவிலிருந்து கற்கிறார். பரிந்துரை பட்டியல்களும் தேவையற்ற மின்னஞ்சல் வடிகட்டிகளும் இதையே செய்கின்றன.`,
    summary: (lesson: LessonCopy) =>
      `“${lesson.title}” சுருக்கம்\n\n• ${lesson.notes[0]}\n• ${lesson.notes[1]}\n\nபாடத்தை மீண்டும் படித்து, ஒரு நண்பருக்கு ஒரு வாக்கியத்தில் விளக்குங்கள். புரிதலைச் சோதிக்க இதுவே சிறந்த வழி.`,
    fallback: (lesson: LessonCopy) =>
      `இந்தப் பாடம் “${lesson.title}”. ${lesson.description}\n\nசுருக்கமாக: ${lesson.notes[0]}\n\nஎந்தப் பகுதி தெளிவாக இல்லை — வரையறை, உதாரணம் அல்லது ஆபத்து — என்று சொன்னால் அதை மட்டும் விரிவாக விளக்குகிறேன்.`,
  },
};

function pickKind(question: string) {
  const q = question.toLowerCase();
  if (/sinhala|සිංහල|singlish|si\b/.test(q)) return "sinhala";
  if (/tamil|தமிழ்/.test(q)) return "tamil";
  if (/example|උදාහරණ|உதாரண/.test(q)) return "example";
  if (/summar|සාරාංශ|சுருக்க/.test(q)) return "summary";
  if (/explain|තේරුම|විස්තර|விளக்க/.test(q)) return "explain";
  return "fallback";
}

export function demoReply(question: string, lesson: LessonCopy, language: Language): string {
  const kind = pickKind(question);
  if (kind === "sinhala") return DEMO.si.explain(lesson);
  if (kind === "tamil") return DEMO.ta.explain(lesson);
  const table = DEMO[language] ?? DEMO.en;
  if (kind === "example") return table.example(lesson);
  if (kind === "summary") return table.summary(lesson);
  if (kind === "explain") return table.explain(lesson);
  return table.fallback(lesson);
}

export async function askGemini(
  system: string,
  history: { role: "user" | "model"; text: string }[],
  question: string,
): Promise<{ text: string; mode: AiMode }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new AiError("NO_KEY");

  let res: Response;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [
            ...history.slice(-6).map((h) => ({ role: h.role, parts: [{ text: h.text }] })),
            { role: "user", parts: [{ text: question }] },
          ],
          generationConfig: { temperature: 0.4, maxOutputTokens: 700, topP: 0.9 },
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
          ],
        }),
        signal: AbortSignal.timeout(25_000),
      },
    );
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new AiError("TIMEOUT");
    }
    throw new AiError("NETWORK");
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    if (res.status === 400 && /API key not valid|API_KEY_INVALID/i.test(detail)) throw new AiError("INVALID_KEY");
    if (res.status === 403) throw new AiError("INVALID_KEY");
    if (res.status === 429) throw new AiError("RATE_LIMIT");
    if (res.status === 404) throw new AiError("MODEL_UNAVAILABLE");
    if (res.status >= 500) throw new AiError("SERVER");
    throw new AiError("SERVER", `GEMINI_ERROR_${res.status}: ${detail}`);
  }

  const data = await res.json().catch(() => null);
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("")
      .trim() ?? "";
  if (!text) throw new AiError("EMPTY_RESPONSE");
  return { text, mode: "live" };
}
