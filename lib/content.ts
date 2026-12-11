import type { Course, Language } from "./types";

export const LANGUAGES: { code: Language; label: string; native: string; short: string }[] = [
  { code: "en", label: "English", native: "English", short: "EN" },
  { code: "si", label: "Sinhala", native: "සිංහල", short: "SI" },
  { code: "ta", label: "Tamil", native: "தமிழ்", short: "TA" },
];

export const languageName = (code: Language) =>
  LANGUAGES.find((l) => l.code === code)?.label ?? "English";

export interface LessonCopy {
  title: string;
  description: string;
  notes: string[];
  objectives: string[];
}

export interface Lesson {
  id: string;
  duration: string;
  copy: Record<Language, LessonCopy>;
}

export interface Module {
  id: string;
  index: number;
  title: Record<Language, string>;
  lessons: Lesson[];
}

export const CANONICAL_COURSE_ID = "ai-fundamentals";

export const COURSES: Course[] = [
  {
    id: "ai-fundamentals",
    title: "AI Fundamentals",
    tagline: "Build a confident foundation in artificial intelligence.",
    description:
      "A guided introduction to what AI is, how machine learning works, and how to use generative AI responsibly. Three modules, six lessons, one short assessment.",
    difficulty: "Beginner",
    hours: 3,
    instructor: "Dr. Nadeesha Perera",
    languages: ["en", "si", "ta"],
    canonicalId: CANONICAL_COURSE_ID,
    accent: "navy",
    topics: ["AI basics", "Machine learning", "Responsible AI"],
  },
  {
    id: "intro-ml",
    title: "Introduction to Machine Learning",
    tagline: "See how data becomes decisions, with no maths background needed.",
    description:
      "A practical look at supervised and unsupervised learning, model behaviour and evaluation. Opens the shared Ai4All sample course so every walkthrough is consistent.",
    difficulty: "Intermediate",
    hours: 4,
    instructor: "Dr. Nadeesha Perera",
    languages: ["en", "si", "ta"],
    canonicalId: CANONICAL_COURSE_ID,
    accent: "teal",
    topics: ["Learning types", "Data", "Model evaluation"],
  },
];

export const courseById = (id: string) => COURSES.find((c) => c.id === id);
export const canonicalCourse = () => COURSES[0];

const OBJ = "learning objectives";
void OBJ;

export const COURSE_MODULES: Module[] = [
  {
    id: "m1",
    index: 1,
    title: {
      en: "Introduction to Artificial Intelligence",
      si: "කෘත්‍රිම බුද්ධිය හැඳින්වීම",
      ta: "செயற்கை நுண்ணறிவு அறிமுகம்",
    },
    lessons: [
      {
        id: "m1l1",
        duration: "4 min",
        copy: {
          en: {
            title: "What is Artificial Intelligence?",
            description:
              "Artificial intelligence is the field of building computer systems that can perform tasks which normally need human judgement, such as recognising a face, translating text or planning a route.",
            notes: [
              "AI systems do not think like people. They find patterns in large amounts of data and use those patterns to make predictions or suggestions.",
              "Most AI in daily use is narrow: it is good at one task, such as speech recognition, and it cannot transfer that skill to an unrelated task.",
              "The field combines computer science, statistics and design. The goal is to help people decide faster and work with less repetition.",
            ],
            objectives: [
              "Define artificial intelligence in your own words.",
              "Recognise narrow AI in everyday products.",
              "Explain the difference between a rule and a learned pattern.",
            ],
          },
          si: {
            title: "කෘත්‍රිම බුද්ධිය යනු කුමක්ද?",
            description:
              "කෘත්‍රිම බුද්ධිය යනු මිනිස් විනිශ්චය අවශ්‍ය වන කාර්යයන්, උදාහරණයක් ලෙස මුහුණු හඳුනාගැනීම, පෙළ පරිවර්තනය කිරීම හෝ මාර්ග සැලසුම් කිරීම, සිදු කළ හැකි පරිගණක පද්ධති ගොඩනැගීමේ ක්ෂේත්‍රයයි.",
            notes: [
              "AI පද්ධති මිනිසුන් මෙන් සිතන්නේ නැත. ඒවා විශාල දත්ත ප්‍රමාණයක රටා සොයාගෙන එම රටා භාවිතයෙන් අනාවැකි හෝ යෝජනා ලබා දෙයි.",
              "එදිනෙදා භාවිතයේ ඇති බොහෝ AI පටු වේ: එය එක් කාර්යයකට දක්ෂ වන අතර එම කුසලතාව වෙනත් කාර්යයකට මාරු කළ නොහැක.",
              "මෙම ක්ෂේත්‍රය පරිගණක විද්‍යාව, සංඛ්‍යානය සහ නිර්මාණය එකට එකතු කරයි. අරමුණ වන්නේ මිනිසුන්ට වේගයෙන් තීරණ ගැනීමට සහ අඩු පුනරාවර්තනයකින් වැඩ කිරීමට උදව් කිරීමයි.",
            ],
            objectives: [
              "කෘත්‍රිම බුද්ධිය ඔබේම වචනවලින් අර්ථ දක්වන්න.",
              "එදිනෙදා නිෂ්පාදනවල පටු AI හඳුනාගන්න.",
              "රීතියක් සහ ඉගෙනගත් රටාවක් අතර වෙනස පැහැදිලි කරන්න.",
            ],
          },
          ta: {
            title: "செயற்கை நுண்ணறிவு என்றால் என்ன?",
            description:
              "செயற்கை நுண்ணறிவு என்பது மனித தீர்ப்பு தேவைப்படும் பணிகளை, உதாரணமாக முகம் அறிதல், உரை மொழிபெயர்ப்பு அல்லது பாதை திட்டமிடல், செய்யக்கூடிய கணினி அமைப்புகளை உருவாக்கும் துறையாகும்.",
            notes: [
              "AI அமைப்புகள் மனிதர்களைப் போல சிந்திப்பதில்லை. அவை பெரிய அளவிலான தரவுகளில் வடிவங்களைக் கண்டறிந்து, அவற்றைப் பயன்படுத்தி கணிப்புகள் அல்லது பரிந்துரைகளை வழங்குகின்றன.",
              "அன்றாட பயன்பாட்டில் உள்ள பெரும்பாலான AI குறுகியது: ஒரு பணியில் மட்டும் திறமையானது, அந்தத் திறனை வேறு பணிக்கு மாற்ற முடியாது.",
              "இந்தத் துறை கணினி அறிவியல், புள்ளியியல் மற்றும் வடிவமைப்பை இணைக்கிறது. மக்கள் விரைவாக முடிவெடுக்கவும், குறைந்த மீள்செயலுடன் வேலை செய்யவும் உதவுவதே இலக்கு.",
            ],
            objectives: [
              "செயற்கை நுண்ணறிவை உங்கள் சொந்த வார்த்தைகளில் வரையறுக்கவும்.",
              "அன்றாட தயாரிப்புகளில் குறுகிய AI-ஐ அடையாளம் காணவும்.",
              "விதிக்கும் கற்ற வடிவத்திற்கும் உள்ள வேறுபாட்டை விளக்கவும்.",
            ],
          },
        },
      },
      {
        id: "m1l2",
        duration: "5 min",
        copy: {
          en: {
            title: "Everyday Applications of AI",
            description:
              "AI already shapes small moments of the day: search results, spam filters, maps, banking fraud alerts and the subtitles on a video.",
            notes: [
              "Recommendation systems learn from what you click and compare your behaviour with millions of other users.",
              "Fraud detection looks for unusual patterns, such as a payment in a new country, and flags them for a human reviewer.",
              "Good products keep a person in the loop. AI proposes; people decide, especially when the outcome affects someone's rights or livelihood.",
            ],
            objectives: [
              "Name three AI applications you used this week.",
              "Describe how a recommendation system uses data.",
              "Explain why human review still matters.",
            ],
          },
          si: {
            title: "එදිනෙදා ජීවිතයේ AI භාවිතා",
            description:
              "AI දැනටමත් දිනයේ කුඩා මොහොතවලට බලපායි: සෙවුම් ප්‍රතිඵල, අනවශ්‍ය තැපැල් පෙරහන්, සිතියම්, බැංකු වංචා අනතුරු ඇඟවීම් සහ වීඩියෝ උපසිරැසි.",
            notes: [
              "නිර්දේශ පද්ධති ඔබ ක්ලික් කරන දේවලින් ඉගෙනගෙන ඔබේ හැසිරීම ලක්ෂ ගණන් අනෙකුත් පරිශීලකයන් සමඟ සසඳයි.",
              "වංචා හඳුනාගැනීම සාමාන්‍ය නොවන රටා සොයයි, උදාහරණයක් ලෙස නව රටක ගෙවීමක්, සහ ඒවා මිනිස් සමාලෝචකයෙකුට යොමු කරයි.",
              "හොඳ නිෂ්පාදන මිනිසෙකු ක්‍රියාවලියේ තබා ගනී. AI යෝජනා කරයි; මිනිසුන් තීරණ ගනී, විශේෂයෙන් ප්‍රතිඵලය කෙනෙකුගේ අයිතිවාසිකම්වලට බලපාන විට.",
            ],
            objectives: [
              "මෙම සතියේ ඔබ භාවිත කළ AI යෙදුම් තුනක් නම් කරන්න.",
              "නිර්දේශ පද්ධතියක් දත්ත භාවිතා කරන ආකාරය විස්තර කරන්න.",
              "මිනිස් සමාලෝචනය තවමත් වැදගත් වන්නේ ඇයිදැයි පැහැදිලි කරන්න.",
            ],
          },
          ta: {
            title: "அன்றாட வாழ்வில் AI பயன்பாடுகள்",
            description:
              "AI ஏற்கனவே நாளின் சிறு தருணங்களை வடிவமைக்கிறது: தேடல் முடிவுகள், தேவையற்ற மின்னஞ்சல் வடிகட்டிகள், வரைபடங்கள், வங்கி மோசடி எச்சரிக்கைகள் மற்றும் வீடியோ வசன வரிகள்.",
            notes: [
              "பரிந்துரை அமைப்புகள் நீங்கள் கிளிக் செய்வதிலிருந்து கற்று, உங்கள் நடத்தையை மில்லியன் கணக்கான பயனர்களுடன் ஒப்பிடுகின்றன.",
              "மோசடி கண்டறிதல் புதிய நாட்டில் செய்யப்பட்ட பணம் போன்ற அசாதாரண வடிவங்களைத் தேடி, மனித மதிப்பாய்வாளருக்கு அனுப்புகிறது.",
              "நல்ல தயாரிப்புகள் மனிதரைச் செயல்பாட்டில் வைத்திருக்கும். AI பரிந்துரைக்கிறது; முடிவை மக்கள் எடுக்கிறார்கள், குறிப்பாக முடிவு ஒருவரின் உரிமைகளைப் பாதிக்கும்போது.",
            ],
            objectives: [
              "இந்த வாரம் நீங்கள் பயன்படுத்திய மூன்று AI செயலிகளைப் பெயரிடுங்கள்.",
              "பரிந்துரை அமைப்பு தரவை எவ்வாறு பயன்படுத்துகிறது என்பதை விவரிக்கவும்.",
              "மனித மதிப்பாய்வு ஏன் இன்னும் முக்கியம் என்பதை விளக்கவும்.",
            ],
          },
        },
      },
    ],
  },
  {
    id: "m2",
    index: 2,
    title: {
      en: "Understanding Machine Learning",
      si: "යන්ත්‍ර ඉගෙනුම තේරුම් ගැනීම",
      ta: "இயந்திர கற்றலைப் புரிந்துகொள்வது",
    },
    lessons: [
      {
        id: "m2l1",
        duration: "6 min",
        copy: {
          en: {
            title: "Introduction to Machine Learning",
            description:
              "Machine learning is a way of building software that improves from examples instead of following instructions written by hand.",
            notes: [
              "A traditional program needs exact rules. A learning program is given examples and adjusts itself until its answers match the examples well enough.",
              "Training data must be relevant and fair. A model trained on incomplete examples will repeat those gaps in real decisions.",
              "The model is tested on data it has not seen before. High accuracy on training data alone does not prove that a model is useful.",
            ],
            objectives: [
              "Compare a rule-based program with a learning program.",
              "Describe the roles of training and test data.",
              "Identify one risk in a small or biased data set.",
            ],
          },
          si: {
            title: "යන්ත්‍ර ඉගෙනුම හැඳින්වීම",
            description:
              "යන්ත්‍ර ඉගෙනුම යනු අතින් ලියන ලද උපදෙස් අනුගමනය කරනවාට වඩා උදාහරණවලින් වැඩිදියුණු වන මෘදුකාංග ගොඩනැගීමේ ක්‍රමයකි.",
            notes: [
              "සාම්ප්‍රදායික වැඩසටහනකට නිශ්චිත රීති අවශ්‍ය වේ. ඉගෙනුම් වැඩසටහනකට උදාහරණ ලබා දී එහි පිළිතුරු උදාහරණවලට තරමක් ගැලපෙන තෙක් එයම සකස් වේ.",
              "පුහුණු දත්ත අදාළ හා සාධාරණ විය යුතුය. අසම්පූර්ණ උදාහරණවලින් පුහුණු වූ ආකෘතියක් එම හිඩැස් සැබෑ තීරණවලදී පුනරාවර්තනය කරයි.",
              "ආකෘතිය පෙර නොදුටු දත්ත මත පරීක්ෂා කරනු ලැබේ. පුහුණු දත්ත මත ඉහළ නිරවද්‍යතාව පමණක් ආකෘතිය ප්‍රයෝජනවත් බව ඔප්පු නොකරයි.",
            ],
            objectives: [
              "රීති පාදක වැඩසටහනක් සහ ඉගෙනුම් වැඩසටහනක් සසඳන්න.",
              "පුහුණු සහ පරීක්ෂණ දත්තවල භූමිකාව විස්තර කරන්න.",
              "කුඩා හෝ අගතිගාමී දත්ත කට්ටලයක ඇති එක් අවදානමක් හඳුනාගන්න.",
            ],
          },
          ta: {
            title: "இயந்திர கற்றல் அறிமுகம்",
            description:
              "இயந்திர கற்றல் என்பது கையால் எழுதப்பட்ட வழிமுறைகளைப் பின்பற்றுவதற்குப் பதிலாக எடுத்துக்காட்டுகளிலிருந்து மேம்படும் மென்பொருளை உருவாக்கும் முறையாகும்.",
            notes: [
              "பாரம்பரிய நிரலுக்கு துல்லியமான விதிகள் தேவை. கற்றல் நிரலுக்கு எடுத்துக்காட்டுகள் வழங்கப்பட்டு, அதன் பதில்கள் எடுத்துக்காட்டுகளுடன் பொருந்தும் வரை அது தன்னைச் சரிசெய்கிறது.",
              "பயிற்சி தரவு பொருத்தமானதாகவும் நியாயமானதாகவும் இருக்க வேண்டும். முழுமையற்ற எடுத்துக்காட்டுகளில் பயிற்றுவிக்கப்பட்ட மாதிரி அந்த இடைவெளிகளை உண்மையான முடிவுகளில் மீண்டும் காட்டும்.",
              "மாதிரி முன்பு பார்க்காத தரவில் சோதிக்கப்படுகிறது. பயிற்சி தரவில் மட்டும் அதிக துல்லியம் இருப்பது மாதிரி பயனுள்ளது என்பதை நிரூபிக்காது.",
            ],
            objectives: [
              "விதி அடிப்படையிலான நிரலுடன் கற்றல் நிரலை ஒப்பிடுங்கள்.",
              "பயிற்சி மற்றும் சோதனை தரவின் பங்குகளை விவரிக்கவும்.",
              "சிறிய அல்லது சார்புடைய தரவுத்தொகுப்பில் உள்ள ஒரு ஆபத்தை அடையாளம் காணவும்.",
            ],
          },
        },
      },
      {
        id: "m2l2",
        duration: "6 min",
        copy: {
          en: {
            title: "Supervised and Unsupervised Learning",
            description:
              "Supervised learning learns from labelled examples. Unsupervised learning looks for structure in data that has no labels.",
            notes: [
              "A supervised model needs a clear target: is this email spam, is this a cat or a dog, will this customer leave next month?",
              "An unsupervised model groups similar records together. Retailers use this to find customer segments they did not plan for.",
              "Choose the approach from the question, not the tool. If you have no labels and need a prediction, collect labels first or reframe the problem.",
            ],
            objectives: [
              "Distinguish labelled from unlabelled data.",
              "Give one example of a supervised task.",
              "Give one example of an unsupervised task.",
            ],
          },
          si: {
            title: "මෙහෙයුම් සහිත හා රහිත ඉගෙනුම",
            description:
              "මෙහෙයුම් සහිත ඉගෙනුම ලේබල් කළ උදාහරණවලින් ඉගෙනගනී. මෙහෙයුම් රහිත ඉගෙනුම ලේබල් නොමැති දත්තවල ව්‍යුහය සොයයි.",
            notes: [
              "මෙහෙයුම් සහිත ආකෘතියකට පැහැදිලි ඉලක්කයක් අවශ්‍ය වේ: මෙම ඊමේල් අනවශ්‍ය ද, මෙය බළලෙක් ද බල්ලෙක් ද, මෙම ගනුදෙනුකරු ලබන මාසයේ ඉවත් වේ ද?",
              "මෙහෙයුම් රහිත ආකෘතියක් සමාන වාර්තා එකට කාණ්ඩ කරයි. සිල්ලර වෙළෙන්දෝ මෙය භාවිතයෙන් සැලසුම් නොකළ පාරිභෝගික කොටස් සොයා ගනී.",
              "ප්‍රශ්නය අනුව ක්‍රමය තෝරන්න, මෙවලම අනුව නොව. ලේබල් නොමැතිව අනාවැකියක් අවශ්‍ය නම් පළමුව ලේබල් එකතු කරන්න, නැතහොත් ගැටලුව නැවත රාමු කරන්න.",
            ],
            objectives: [
              "ලේබල් කළ සහ ලේබල් නොකළ දත්ත වෙන්කර හඳුනාගන්න.",
              "මෙහෙයුම් සහිත කාර්යයකට එක් උදාහරණයක් දෙන්න.",
              "මෙහෙයුම් රහිත කාර්යයකට එක් උදාහරණයක් දෙන්න.",
            ],
          },
          ta: {
            title: "மேற்பார்வை மற்றும் மேற்பார்வையற்ற கற்றல்",
            description:
              "மேற்பார்வை கற்றல் லேபிளிடப்பட்ட எடுத்துக்காட்டுகளிலிருந்து கற்கிறது. மேற்பார்வையற்ற கற்றல் லேபிள்கள் இல்லாத தரவில் அமைப்பைத் தேடுகிறது.",
            notes: [
              "மேற்பார்வை மாதிரிக்கு தெளிவான இலக்கு தேவை: இந்த மின்னஞ்சல் தேவையற்றதா, இது பூனையா நாயா, இந்த வாடிக்கையாளர் அடுத்த மாதம் விலகுவாரா?",
              "மேற்பார்வையற்ற மாதிரி ஒத்த பதிவுகளை ஒன்றாகத் தொகுக்கிறது. சில்லறை விற்பனையாளர்கள் திட்டமிடாத வாடிக்கையாளர் பிரிவுகளைக் கண்டறிய இதைப் பயன்படுத்துகிறார்கள்.",
              "கருவியை அல்ல, கேள்வியை வைத்து அணுகுமுறையைத் தேர்ந்தெடுக்கவும். லேபிள்கள் இல்லாமல் கணிப்பு தேவைப்பட்டால் முதலில் லேபிள்களைச் சேகரிக்கவும் அல்லது சிக்கலை மாற்றி அமைக்கவும்.",
            ],
            objectives: [
              "லேபிளிடப்பட்ட மற்றும் லேபிளிடப்படாத தரவை வேறுபடுத்துங்கள்.",
              "மேற்பார்வை பணிக்கு ஒரு எடுத்துக்காட்டு தரவும்.",
              "மேற்பார்வையற்ற பணிக்கு ஒரு எடுத்துக்காட்டு தரவும்.",
            ],
          },
        },
      },
    ],
  },
  {
    id: "m3",
    index: 3,
    title: {
      en: "Generative AI and Responsible AI",
      si: "ජනන AI සහ වගකීම් සහිත AI",
      ta: "உருவாக்கும் AI மற்றும் பொறுப்பான AI",
    },
    lessons: [
      {
        id: "m3l1",
        duration: "5 min",
        copy: {
          en: {
            title: "Introduction to Generative AI",
            description:
              "Generative AI creates new text, images, audio or code by predicting likely patterns from its training data.",
            notes: [
              "A large language model predicts the next piece of text, one token at a time. The result can read well and still be wrong.",
              "Generative tools are useful for drafting, summarising and explaining. They are weak at verifying facts unless they are connected to a reliable source.",
              "Always check names, dates, numbers and citations. Treat a draft as a starting point, not as evidence.",
            ],
            objectives: [
              "Explain in simple terms how a language model produces text.",
              "List two useful tasks for a generative tool.",
              "Describe one reason to verify an AI answer.",
            ],
          },
          si: {
            title: "ජනන AI හැඳින්වීම",
            description:
              "ජනන AI එහි පුහුණු දත්තවලින් සම්භාවිත රටා අනාවැකි කියමින් නව පෙළ, රූප, ශ්‍රව්‍ය හෝ කේත නිර්මාණය කරයි.",
            notes: [
              "විශාල භාෂා ආකෘතියක් එක් වරකට එක් ටෝකනයක් ලෙස ඊළඟ පෙළ කොටස අනාවැකි කියයි. ප්‍රතිඵලය හොඳින් කියවිය හැකි වුවත් වැරදි විය හැක.",
              "ජනන මෙවලම් කෙටුම්පත් කිරීමට, සාරාංශ කිරීමට සහ පැහැදිලි කිරීමට ප්‍රයෝජනවත් වේ. විශ්වාසදායක මූලාශ්‍රයකට සම්බන්ධ නොවන්නේ නම් ඒවා කරුණු තහවුරු කිරීමට දුර්වල වේ.",
              "නම්, දින, සංඛ්‍යා සහ උපුටා දැක්වීම් සැමවිටම පරීක්ෂා කරන්න. කෙටුම්පතක් ආරම්භක ස්ථානයක් ලෙස සලකන්න, සාක්ෂියක් ලෙස නොව.",
            ],
            objectives: [
              "භාෂා ආකෘතියක් පෙළ නිපදවන ආකාරය සරලව පැහැදිලි කරන්න.",
              "ජනන මෙවලමක් සඳහා ප්‍රයෝජනවත් කාර්යයන් දෙකක් ලැයිස්තුගත කරන්න.",
              "AI පිළිතුරක් තහවුරු කළ යුතු හේතුවක් විස්තර කරන්න.",
            ],
          },
          ta: {
            title: "உருவாக்கும் AI அறிமுகம்",
            description:
              "உருவாக்கும் AI அதன் பயிற்சி தரவிலிருந்து சாத்தியமான வடிவங்களைக் கணித்து புதிய உரை, படங்கள், ஒலி அல்லது குறியீட்டை உருவாக்குகிறது.",
            notes: [
              "பெரிய மொழி மாதிரி ஒரு நேரத்தில் ஒரு டோக்கனாக அடுத்த உரையைக் கணிக்கிறது. முடிவு நன்றாகப் படிக்கக்கூடியதாக இருந்தாலும் தவறாக இருக்கலாம்.",
              "உருவாக்கும் கருவிகள் வரைவு எழுத, சுருக்க, விளக்க பயனுள்ளவை. நம்பகமான மூலத்துடன் இணைக்கப்படாவிட்டால் உண்மைகளைச் சரிபார்ப்பதில் பலவீனமானவை.",
              "பெயர்கள், தேதிகள், எண்கள் மற்றும் மேற்கோள்களை எப்போதும் சரிபார்க்கவும். வரைவை ஆரம்பப் புள்ளியாகக் கருதுங்கள், ஆதாரமாக அல்ல.",
            ],
            objectives: [
              "மொழி மாதிரி உரையை உருவாக்கும் விதத்தை எளிமையாக விளக்கவும்.",
              "உருவாக்கும் கருவிக்கு இரண்டு பயனுள்ள பணிகளைப் பட்டியலிடுங்கள்.",
              "AI பதிலைச் சரிபார்க்க வேண்டிய ஒரு காரணத்தை விவரிக்கவும்.",
            ],
          },
        },
      },
      {
        id: "m3l2",
        duration: "5 min",
        copy: {
          en: {
            title: "Responsible and Ethical AI Usage",
            description:
              "Responsible AI means using these tools in ways that are fair, transparent, safe and accountable to the people affected.",
            notes: [
              "Protect private data. Do not paste identity numbers, medical records or confidential student information into a public AI tool.",
              "Be transparent about AI help. Say when a draft, summary or answer came from a tool, and review it before you publish.",
              "Keep a person responsible for every decision. AI can support a judgement; it should not hide who made it.",
            ],
            objectives: [
              "Name three principles of responsible AI.",
              "Identify data that must not be shared with an AI tool.",
              "Explain how to keep human accountability in a workflow.",
            ],
          },
          si: {
            title: "වගකීම් සහිත හා සදාචාරාත්මක AI භාවිතය",
            description:
              "වගකීම් සහිත AI යනු මෙම මෙවලම් සාධාරණ, විනිවිද පෙනෙන, ආරක්ෂිත සහ බලපෑමට ලක්වන පුද්ගලයන්ට වගකීම් දරන ආකාරයෙන් භාවිත කිරීමයි.",
            notes: [
              "පෞද්ගලික දත්ත ආරක්ෂා කරන්න. හැඳුනුම්පත් අංක, වෛද්‍ය වාර්තා හෝ රහස්‍ය සිසු තොරතුරු පොදු AI මෙවලමකට අලවන්න එපා.",
              "AI සහාය ගැන විනිවිදභාවය තබා ගන්න. කෙටුම්පතක්, සාරාංශයක් හෝ පිළිතුරක් මෙවලමකින් ආවේ නම් එය කියන්න, සහ පළ කිරීමට පෙර සමාලෝචනය කරන්න.",
              "සෑම තීරණයකටම මිනිසෙකු වගකීම් දරන්නට සලස්වන්න. AI විනිශ්චයකට සහාය විය හැක; එය තීරණය ගත්තේ කවුරුන්ද යන්න සඟවා නොගත යුතුය.",
            ],
            objectives: [
              "වගකීම් සහිත AI හි මූලධර්ම තුනක් නම් කරන්න.",
              "AI මෙවලමක් සමඟ බෙදා නොගත යුතු දත්ත හඳුනාගන්න.",
              "වැඩ ප්‍රවාහයක මිනිස් වගකීම රැක ගන්නේ කෙසේද පැහැදිලි කරන්න.",
            ],
          },
          ta: {
            title: "பொறுப்பான மற்றும் நெறிமுறை AI பயன்பாடு",
            description:
              "பொறுப்பான AI என்பது இந்தக் கருவிகளை நியாயமான, வெளிப்படையான, பாதுகாப்பான மற்றும் பாதிக்கப்படும் மக்களுக்குப் பொறுப்பான வழிகளில் பயன்படுத்துவதாகும்.",
            notes: [
              "தனிப்பட்ட தரவைப் பாதுகாக்கவும். அடையாள எண்கள், மருத்துவப் பதிவுகள் அல்லது ரகசிய மாணவர் தகவல்களை பொது AI கருவியில் ஒட்ட வேண்டாம்.",
              "AI உதவியைப் பற்றி வெளிப்படையாக இருக்கவும். வரைவு, சுருக்கம் அல்லது பதில் ஒரு கருவியிலிருந்து வந்ததைச் சொல்லி, வெளியிடும் முன் சரிபார்க்கவும்.",
              "ஒவ்வொரு முடிவுக்கும் ஒரு மனிதரைப் பொறுப்பாக வைத்திருங்கள். AI தீர்ப்புக்கு உதவலாம்; முடிவை யார் எடுத்தார்கள் என்பதை மறைக்கக் கூடாது.",
            ],
            objectives: [
              "பொறுப்பான AI-யின் மூன்று கொள்கைகளைப் பெயரிடுங்கள்.",
              "AI கருவியுடன் பகிரக்கூடாத தரவை அடையாளம் காணவும்.",
              "பணிப்பாய்வில் மனித பொறுப்பை எவ்வாறு பாதுகாப்பது என்பதை விளக்கவும்.",
            ],
          },
        },
      },
    ],
  },
];

export const ALL_LESSONS: Lesson[] = COURSE_MODULES.flatMap((m) => m.lessons);
export const LESSON_COUNT = ALL_LESSONS.length;
export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);

export interface QuizQuestion {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correct: number;
  why: string;
}

export const QUIZ_PASS_MARK = 60;
export const QUIZ_TIME_LIMIT_SECONDS = 300;

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    topic: "Definition of AI",
    question: "Which statement best describes artificial intelligence?",
    options: [
      "A system that can think exactly like a human being",
      "Computer systems that perform tasks which normally need human judgement",
      "A database that stores every human decision",
      "A robot that must have a physical body",
    ],
    correct: 1,
    why: "AI covers computer systems that carry out tasks such as recognition, translation and prediction. It does not need to think like a person.",
  },
  {
    id: "q2",
    topic: "Machine learning",
    question: "What makes machine learning different from a traditional program?",
    options: [
      "It cannot make mistakes",
      "It uses no data at all",
      "It improves from examples instead of hand-written rules",
      "It only works on images",
    ],
    correct: 2,
    why: "A learning model adjusts itself from examples. A traditional program follows rules written by a developer.",
  },
  {
    id: "q3",
    topic: "Supervised learning",
    question: "Which task is an example of supervised learning?",
    options: [
      "Grouping customers into segments without labels",
      "Predicting whether an email is spam from previously labelled emails",
      "Generating a poem from a prompt",
      "Compressing a large file",
    ],
    correct: 1,
    why: "The spam filter learns from examples that already carry a spam or not-spam label, so it is supervised.",
  },
  {
    id: "q4",
    topic: "Generative AI",
    question: "A generative AI tool gives you a confident answer with a citation. What should you do first?",
    options: [
      "Publish it immediately because it includes a citation",
      "Ask the tool to repeat the same answer",
      "Verify the citation and the facts against a reliable source",
      "Assume the citation is invented and discard the answer",
    ],
    correct: 2,
    why: "Generative models can produce fluent but incorrect output. Check facts and sources before you rely on them.",
  },
  {
    id: "q5",
    topic: "Responsible AI",
    question: "Which action best follows responsible AI practice?",
    options: [
      "Pasting student identity numbers into a public chatbot to save time",
      "Letting an AI system approve certificates without human review",
      "Telling readers that a summary was drafted with an AI tool and reviewing it",
      "Removing the author's name from an AI-assisted report",
    ],
    correct: 2,
    why: "Transparency and human review are core responsible AI practices. Private data stays out of public tools.",
  },
];
