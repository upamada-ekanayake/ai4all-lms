import type { Language } from "./types";

export interface LearningStrings {
  courseContent: string;
  module: string;
  lessonOf: string;
  completed: string;
  current: string;
  previousLesson: string;
  nextLesson: string;
  finishCourse: string;
  dashboard: string;
  takeQuiz: string;
  resumeQuiz: string;
  quiz: string;
  lessonsComplete: (done: number, total: number) => string;
  lessonNotes: string;
  learningObjectives: string;
  learningResources: string;
  notesOnPage: string;
  assessmentLink: string;
  assessmentInfo: string;
  bestScore: string;
  notTaken: string;
  startQuiz: string;
  retakeQuiz: string;
  trackCompleted: string;
  trackCompletedBody: string;
  myCertificates: string;
  learningTip: string;
  learningTipBody: string;
  syntheticNote: string;
  progressStored: (language: string) => string;
  ai: {
    title: string;
    greeting: string;
    disclaimer: string;
    placeholder: string;
    thinking: string;
    error: string;
    retry: string;
    clear: string;
    live: string;
    demo: string;
    answerLabel: string;
    demoAnswerLabel: string;
    lockedTitle: string;
    lockedBody: string;
    suggestions: string[];
  };
}

const EN: LearningStrings = {
  courseContent: "Course content",
  module: "Module",
  lessonOf: "Lesson",
  completed: "Completed",
  current: "Current lesson",
  previousLesson: "Previous lesson",
  nextLesson: "Next lesson",
  finishCourse: "Finish course",
  dashboard: "Dashboard",
  takeQuiz: "Take quiz",
  resumeQuiz: "Resume quiz",
  quiz: "Quiz",
  lessonsComplete: (done, total) => `${done}/${total} complete`,
  lessonNotes: "Lesson notes",
  learningObjectives: "Learning objectives",
  learningResources: "Learning resources",
  notesOnPage: "Lesson notes on this page",
  assessmentLink: "AI Fundamentals assessment",
  assessmentInfo: "5 questions · 5 minute timer · 60% pass mark. AI assistance closes during the quiz.",
  bestScore: "Best score",
  notTaken: "Not taken",
  startQuiz: "Start quiz",
  retakeQuiz: "Retake quiz",
  trackCompleted: "Track completed",
  trackCompletedBody: "You can request your certificate.",
  myCertificates: "My certificates",
  learningTip: "Learning tip",
  learningTipBody: "Ask the assistant to explain the lesson in Sinhala or Tamil. Progress stays with the language track you selected.",
  syntheticNote: "Video and lesson content are synthetic demonstration material.",
  progressStored: (language) => `Progress is stored for the ${language} track.`,
  ai: {
    title: "AI learning assistant",
    greeting: "Hello. I can explain",
    disclaimer: "This panel sends your question and the current lesson notes to the AI service. Do not share personal data.",
    placeholder: "Ask about this lesson…",
    thinking: "Reading the lesson notes…",
    error: "The assistant could not answer. Try again.",
    retry: "Try again",
    clear: "Clear conversation",
    live: "Live Gemini",
    demo: "Demo answers",
    answerLabel: "Gemini",
    demoAnswerLabel: "Demonstration answer",
    lockedTitle: "AI assistance is paused",
    lockedBody: "An assessment is active. The assistant is unavailable until you submit the quiz.",
    suggestions: ["Explain this lesson", "Give me a simple example", "Summarize this topic", "Explain this in Sinhala"],
  },
};

const SI: LearningStrings = {
  courseContent: "පාඩම් මාලාව",
  module: "මොඩියුලය",
  lessonOf: "පාඩම",
  completed: "සම්පූර්ණයි",
  current: "වත්මන් පාඩම",
  previousLesson: "පෙර පාඩම",
  nextLesson: "ඊළඟ පාඩම",
  finishCourse: "පාඩම් මාලාව අවසන් කරන්න",
  dashboard: "ප්‍රධාන පුවරුව",
  takeQuiz: "පරීක්ෂණයට යන්න",
  resumeQuiz: "පරීක්ෂණය දිගටම කරන්න",
  quiz: "පරීක්ෂණය",
  lessonsComplete: (done, total) => `පාඩම් ${total} න් ${done} ක් සම්පූර්ණයි`,
  lessonNotes: "පාඩම් සටහන්",
  learningObjectives: "ඉගෙනුම් අරමුණු",
  learningResources: "ඉගෙනුම් සම්පත්",
  notesOnPage: "මෙම පිටුවේ පාඩම් සටහන්",
  assessmentLink: "AI මූලිකාංග පරීක්ෂණය",
  assessmentInfo: "ප්‍රශ්න 5 ක් · විනාඩි 5 ක කාලයක් · සමත් වීමට 60%. පරීක්ෂණය අතරතුර AI සහාය නතර වේ.",
  bestScore: "හොඳම ලකුණු",
  notTaken: "තවම නැත",
  startQuiz: "පරීක්ෂණය අරඹන්න",
  retakeQuiz: "නැවත උත්සාහ කරන්න",
  trackCompleted: "මාර්ගය සම්පූර්ණයි",
  trackCompletedBody: "ඔබට සහතිකය ඉල්ලිය හැක.",
  myCertificates: "මගේ සහතික",
  learningTip: "ඉගෙනුම් ඉඟිය",
  learningTipBody: "සිංහල හෝ දෙමළෙන් පාඩම පැහැදිලි කරන ලෙස සහායකගෙන් අසන්න. ඔබ තෝරාගත් භාෂා මාර්ගයේ ප්‍රගතිය රැඳේ.",
  syntheticNote: "වීඩියෝ සහ පාඩම් අන්තර්ගතය නිර්මාණාත්මක ආදර්ශ දත්ත වේ.",
  progressStored: (language) => `${language} මාර්ගය සඳහා ප්‍රගතිය සුරකිනු ලැබේ.`,
  ai: {
    title: "AI ඉගෙනුම් සහායක",
    greeting: "ආයුබෝවන්. මට පැහැදිලි කළ හැක්කේ",
    disclaimer: "මෙම පැනලය ඔබේ ප්‍රශ්නය සහ වත්මන් පාඩම් සටහන් AI සේවාවට යවයි. පෞද්ගලික දත්ත බෙදා නොගන්න.",
    placeholder: "මෙම පාඩම ගැන අසන්න…",
    thinking: "පාඩම් සටහන් කියවමින්…",
    error: "සහායකට පිළිතුරු දිය නොහැකි විය. නැවත උත්සාහ කරන්න.",
    retry: "නැවත උත්සාහ කරන්න",
    clear: "සංවාදය මකන්න",
    live: "Live Gemini",
    demo: "ආදර්ශ පිළිතුරු",
    answerLabel: "Gemini",
    demoAnswerLabel: "ආදර්ශ පිළිතුර",
    lockedTitle: "AI සහාය නතර කර ඇත",
    lockedBody: "පරීක්ෂණයක් ක්‍රියාත්මකයි. පරීක්ෂණය ඉදිරිපත් කරන තෙක් සහායක නොමැත.",
    suggestions: ["මෙම පාඩම පැහැදිලි කරන්න", "සරල උදාහරණයක් දෙන්න", "මෙම මාතෘකාව සාරාංශ කරන්න", "English වලින් පැහැදිලි කරන්න"],
  },
};

const TA: LearningStrings = {
  courseContent: "பாடத் தொகுதி",
  module: "தொகுதி",
  lessonOf: "பாடம்",
  completed: "முடிந்தது",
  current: "தற்போதைய பாடம்",
  previousLesson: "முந்தைய பாடம்",
  nextLesson: "அடுத்த பாடம்",
  finishCourse: "பாடத்தை முடிக்க",
  dashboard: "முகப்பு",
  takeQuiz: "தேர்வை எடுக்க",
  resumeQuiz: "தேர்வைத் தொடர",
  quiz: "தேர்வு",
  lessonsComplete: (done, total) => `${total} பாடங்களில் ${done} முடிந்தது`,
  lessonNotes: "பாடக் குறிப்புகள்",
  learningObjectives: "கற்றல் இலக்குகள்",
  learningResources: "கற்றல் வளங்கள்",
  notesOnPage: "இந்தப் பக்கத்தில் பாடக் குறிப்புகள்",
  assessmentLink: "AI அடிப்படைகள் தேர்வு",
  assessmentInfo: "5 கேள்விகள் · 5 நிமிட நேரம் · தேர்ச்சிக்கு 60%. தேர்வின் போது AI உதவி நிறுத்தப்படும்.",
  bestScore: "சிறந்த மதிப்பெண்",
  notTaken: "இன்னும் இல்லை",
  startQuiz: "தேர்வைத் தொடங்கு",
  retakeQuiz: "மீண்டும் முயற்சி",
  trackCompleted: "பாதை முடிந்தது",
  trackCompletedBody: "உங்கள் சான்றிதழைக் கோரலாம்.",
  myCertificates: "எனது சான்றிதழ்கள்",
  learningTip: "கற்றல் குறிப்பு",
  learningTipBody: "சிங்களம் அல்லது தமிழில் பாடத்தை விளக்கச் சொல்லுங்கள். நீங்கள் தேர்ந்தெடுத்த மொழிப் பாதையில் முன்னேற்றம் இருக்கும்.",
  syntheticNote: "வீடியோ மற்றும் பாட உள்ளடக்கம் செயற்கை விளக்க உள்ளடக்கம்.",
  progressStored: (language) => `${language} பாதைக்கான முன்னேற்றம் சேமிக்கப்படுகிறது.`,
  ai: {
    title: "AI கற்றல் உதவியாளர்",
    greeting: "வணக்கம். என்னால் விளக்க முடியும்",
    disclaimer: "இந்தப் பலகை உங்கள் கேள்வியையும் தற்போதைய பாடக் குறிப்புகளையும் AI சேவைக்கு அனுப்பும். தனிப்பட்ட தரவைப் பகிர வேண்டாம்.",
    placeholder: "இந்தப் பாடம் பற்றி கேளுங்கள்…",
    thinking: "பாடக் குறிப்புகளைப் படிக்கிறது…",
    error: "உதவியாளரால் பதிலளிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    retry: "மீண்டும் முயற்சி",
    clear: "உரையாடலை அழி",
    live: "Live Gemini",
    demo: "விளக்க பதில்கள்",
    answerLabel: "Gemini",
    demoAnswerLabel: "விளக்கப் பதில்",
    lockedTitle: "AI உதவி நிறுத்தப்பட்டுள்ளது",
    lockedBody: "தேர்வு நடைபெறுகிறது. தேர்வைச் சமர்ப்பிக்கும் வரை உதவியாளர் கிடைக்காது.",
    suggestions: ["இந்தப் பாடத்தை விளக்குங்கள்", "எளிய உதாரணம் தாருங்கள்", "இந்தத் தலைப்பை சுருக்கவும்", "ஆங்கிலத்தில் விளக்குங்கள்"],
  },
};

export const LEARNING_STRINGS: Record<Language, LearningStrings> = { en: EN, si: SI, ta: TA };
export const learningStrings = (language: Language) => LEARNING_STRINGS[language] ?? EN;

export interface QuizStrings {
  badge: string;
  title: (course: string) => string;
  intro: (passMark: number) => string;
  questions: string;
  oneAnswer: string;
  timer: (minutes: number) => string;
  timerHint: string;
  passMark: (mark: number) => string;
  bestScore: (score: string) => string;
  aiTitle: string;
  aiBody: string;
  start: string;
  retake: string;
  starting: string;
  returnLesson: string;
  integrity: string;
  integrityPoints: string[];
  record: string;
  previousAttempts: string;
  best: string;
  warningsLast: string;
  status: string;
  passed: string;
  notPassed: string;
  questionOf: (n: number, total: number) => string;
  previous: string;
  next: string;
  submit: string;
  submitAssessment: string;
  answered: (n: number, total: number) => string;
  confirmTitle: string;
  confirmBody: (answered: number, total: number) => string;
  keepWorking: string;
  monitoring: string;
  tabWarnings: string;
  monitoringBody: string;
  aiLocked: string;
  tryAsk: string;
  resultTitle: (score: number) => string;
  resultBody: (correct: number, total: number, mark: number) => string;
  passedBadge: string;
  failedBadge: string;
  requirementsComplete: string;
  quizPassed: string;
  retryHint: string;
  review: string;
  yourAnswer: string;
  correctAnswer: string;
  notAnswered: string;
  requestCertificate: string;
  backToCourse: string;
  assistantRestored: string;
  assistantRestoredBody: string;
  sessionRecord: string;
  warningsRecorded: string;
  answeredLabel: string;
  aiDuring: string;
  blocked: string;
  informational: string;
  timeLeft: string;
}

const EN_Q: QuizStrings = {
  badge: "Module assessment",
  title: (course) => `${course} assessment`,
  intro: (mark) => `Five multiple-choice questions on the ideas covered in this course. The pass mark is ${mark}%. Read each question carefully, then submit before the timer ends.`,
  questions: "questions",
  oneAnswer: "One correct answer each",
  timer: (minutes) => `${minutes} minute timer`,
  timerHint: "Starts when you begin",
  passMark: (mark) => `${mark}% to pass`,
  bestScore: (score) => `Best score: ${score}`,
  aiTitle: "AI assistance is unavailable during the assessment",
  aiBody: "The AI assistant and the server endpoint close while an attempt is active. Access returns after you submit.",
  start: "Start assessment",
  retake: "Retake assessment",
  starting: "Starting…",
  returnLesson: "Return to the lesson",
  integrity: "Assessment integrity",
  integrityPoints: [
    "Tab switches are recorded and shown to staff.",
    "Warnings do not end the attempt automatically.",
    "This prototype does not lock your browser or block other tools.",
  ],
  record: "Your record",
  previousAttempts: "Previous attempts",
  best: "Best score",
  warningsLast: "Warnings last attempt",
  status: "Status",
  passed: "Passed",
  notPassed: "Not passed",
  questionOf: (n, total) => `Question ${n} of ${total}`,
  previous: "Previous",
  next: "Next",
  submit: "Submit",
  submitAssessment: "Submit assessment",
  answered: (n, total) => `${n} of ${total} answered`,
  confirmTitle: "Submit the assessment?",
  confirmBody: (answered, total) =>
    `You answered ${answered} of ${total} questions.${answered < total ? " Unanswered questions will be marked incorrect." : ""} You cannot change answers after submission.`,
  keepWorking: "Keep working",
  monitoring: "Assessment monitoring",
  tabWarnings: "Tab-switch warnings",
  monitoringBody: "Leaving this tab adds a warning. The count is visible to staff. It does not automatically fail the attempt.",
  aiLocked: "AI assistant locked",
  tryAsk: "Try to ask the AI assistant",
  resultTitle: (score) => `You scored ${score}%`,
  resultBody: (correct, total, mark) => `${correct} of ${total} answers correct. Pass mark: ${mark}%.`,
  passedBadge: "Assessment passed",
  failedBadge: "Not passed",
  requirementsComplete: "Course requirements are complete. You can request your certificate.",
  quizPassed: "Quiz passed. Finish the remaining lessons to reach 100%.",
  retryHint: "You can retry the assessment. Review the explanations below first.",
  review: "Answer review",
  yourAnswer: "Your answer",
  correctAnswer: "Correct answer",
  notAnswered: "Not answered",
  requestCertificate: "Request certificate",
  backToCourse: "Back to course",
  assistantRestored: "Assistant restored",
  assistantRestoredBody: "The AI learning assistant is available again. Ask for an explanation of any answer you missed.",
  sessionRecord: "Session record",
  warningsRecorded: "Warnings recorded",
  answeredLabel: "Questions answered",
  aiDuring: "AI access during quiz",
  blocked: "Blocked",
  informational: "Warnings are informational. They are not used to fail a student automatically.",
  timeLeft: "Time left",
};

const SI_Q: QuizStrings = {
  badge: "මොඩියුල පරීක්ෂණය",
  title: (course) => `${course} පරීක්ෂණය`,
  intro: (mark) => `මෙම පාඩම් මාලාවේ අදහස් මත පදනම් වූ තේරීම් ප්‍රශ්න පහක්. සමත් වීමට ${mark}% අවශ්‍යයි. සෑම ප්‍රශ්නයක්ම හොඳින් කියවා, කාලය අවසන් වීමට පෙර ඉදිරිපත් කරන්න.`,
  questions: "ප්‍රශ්න",
  oneAnswer: "එක් නිවැරදි පිළිතුරක් බැගින්",
  timer: (minutes) => `විනාඩි ${minutes} ක කාලයක්`,
  timerHint: "ඔබ ආරම්භ කරන විට ගණන් කිරීම අරඹයි",
  passMark: (mark) => `සමත් වීමට ${mark}%`,
  bestScore: (score) => `හොඳම ලකුණු: ${score}`,
  aiTitle: "පරීක්ෂණය අතරතුර AI සහාය නොමැත",
  aiBody: "පරීක්ෂණයක් ක්‍රියාත්මක වන විට AI සහායක සහ සේවාදායකය වසා ඇත. ඉදිරිපත් කිරීමෙන් පසු නැවත ලබාගත හැක.",
  start: "පරීක්ෂණය අරඹන්න",
  retake: "නැවත පරීක්ෂණය",
  starting: "ආරම්භ වෙමින්…",
  returnLesson: "පාඩමට නැවත යන්න",
  integrity: "පරීක්ෂණ අඛණ්ඩතාව",
  integrityPoints: [
    "ටැබ් මාරු කිරීම් සටහන් වී කාර්ය මණ්ඩලයට පෙන්වයි.",
    "අනතුරු ඇඟවීම් නිසා උත්සාහය ස්වයංක්‍රීයව අවසන් නොවේ.",
    "මෙම ආදර්ශය බ්‍රව්සරය අගුළු නොදමයි හෝ වෙනත් මෙවලම් අවහිර නොකරයි.",
  ],
  record: "ඔබේ වාර්තාව",
  previousAttempts: "පෙර උත්සාහ",
  best: "හොඳම ලකුණු",
  warningsLast: "පසුගිය උත්සාහයේ අනතුරු ඇඟවීම්",
  status: "තත්ත්වය",
  passed: "සමත්",
  notPassed: "සමත් නොවීය",
  questionOf: (n, total) => `ප්‍රශ්නය ${n}/${total}`,
  previous: "පෙර",
  next: "ඊළඟ",
  submit: "ඉදිරිපත් කරන්න",
  submitAssessment: "පරීක්ෂණය ඉදිරිපත් කරන්න",
  answered: (n, total) => `${total} න් ${n} ක් පිළිතුරු දී ඇත`,
  confirmTitle: "පරීක්ෂණය ඉදිරිපත් කරන්නද?",
  confirmBody: (answered, total) =>
    `ඔබ ප්‍රශ්න ${total} න් ${answered} කට පිළිතුරු දී ඇත.${answered < total ? " පිළිතුරු නොදුන් ප්‍රශ්න වැරදි ලෙස සලකනු ලැබේ." : ""} ඉදිරිපත් කිරීමෙන් පසු පිළිතුරු වෙනස් කළ නොහැක.`,
  keepWorking: "දිගටම කරන්න",
  monitoring: "පරීක්ෂණ අධීක්ෂණය",
  tabWarnings: "ටැබ් මාරු අනතුරු ඇඟවීම්",
  monitoringBody: "මෙම ටැබය හැර යාම අනතුරු ඇඟවීමක් එකතු කරයි. ගණන කාර්ය මණ්ඩලයට පෙනේ. එය උත්සාහය ස්වයංක්‍රීයව අසමත් නොකරයි.",
  aiLocked: "AI සහායක අගුළු දමා ඇත",
  tryAsk: "AI සහායකගෙන් අසන්න උත්සාහ කරන්න",
  resultTitle: (score) => `ඔබ ${score}% ලබා ගත්තා`,
  resultBody: (correct, total, mark) => `පිළිතුරු ${total} න් ${correct} ක් නිවැරදි. සමත් වීමට ${mark}%.`,
  passedBadge: "පරීක්ෂණය සමත්",
  failedBadge: "සමත් නොවීය",
  requirementsComplete: "පාඩම් මාලාවේ අවශ්‍යතා සම්පූර්ණයි. ඔබට සහතිකය ඉල්ලිය හැක.",
  quizPassed: "පරීක්ෂණය සමත්. 100% සඳහා ඉතිරි පාඩම් සම්පූර්ණ කරන්න.",
  retryHint: "ඔබට නැවත උත්සාහ කළ හැක. පළමුව පහත පැහැදිලි කිරීම් සමාලෝචනය කරන්න.",
  review: "පිළිතුරු සමාලෝචනය",
  yourAnswer: "ඔබේ පිළිතුර",
  correctAnswer: "නිවැරදි පිළිතුර",
  notAnswered: "පිළිතුරු දී නැත",
  requestCertificate: "සහතිකය ඉල්ලන්න",
  backToCourse: "පාඩම් මාලාවට",
  assistantRestored: "සහායක නැවත ලබා ගත හැක",
  assistantRestoredBody: "AI ඉගෙනුම් සහායක නැවත ක්‍රියාත්මකයි. ඔබට අතපසු වූ පිළිතුරක් ගැන අසන්න.",
  sessionRecord: "සැසි වාර්තාව",
  warningsRecorded: "සටහන් වූ අනතුරු ඇඟවීම්",
  answeredLabel: "පිළිතුරු දුන් ප්‍රශ්න",
  aiDuring: "පරීක්ෂණය අතරතුර AI ප්‍රවේශය",
  blocked: "අවහිරයි",
  informational: "අනතුරු ඇඟවීම් තොරතුරු සඳහා පමණි. ඒවා සිසුවෙකු ස්වයංක්‍රීයව අසමත් කිරීමට භාවිත නොකරයි.",
  timeLeft: "ඉතිරි කාලය",
};

const TA_Q: QuizStrings = { ...EN_Q };
TA_Q.badge = "தொகுதி தேர்வு";
TA_Q.title = (course) => `${course} தேர்வு`;
TA_Q.intro = (mark) => `இந்தப் பாடத்தில் உள்ள கருத்துகள் பற்றிய ஐந்து பல்தேர்வு கேள்விகள். தேர்ச்சிக்கு ${mark}% தேவை. ஒவ்வொரு கேள்வியையும் கவனமாகப் படித்து, நேரம் முடிவதற்கு முன் சமர்ப்பிக்கவும்.`;
TA_Q.questions = "கேள்விகள்";
TA_Q.oneAnswer = "ஒவ்வொன்றுக்கும் ஒரு சரியான பதில்";
TA_Q.timer = (minutes) => `${minutes} நிமிட நேரம்`;
TA_Q.timerHint = "நீங்கள் தொடங்கும்போது தொடங்கும்";
TA_Q.passMark = (mark) => `தேர்ச்சிக்கு ${mark}%`;
TA_Q.bestScore = (score) => `சிறந்த மதிப்பெண்: ${score}`;
TA_Q.aiTitle = "தேர்வின் போது AI உதவி கிடைக்காது";
TA_Q.aiBody = "தேர்வு நடைபெறும் போது AI உதவியாளரும் சேவையும் மூடப்படும். சமர்ப்பித்த பிறகு மீண்டும் கிடைக்கும்.";
TA_Q.start = "தேர்வைத் தொடங்கு";
TA_Q.retake = "மீண்டும் தேர்வு";
TA_Q.starting = "தொடங்குகிறது…";
TA_Q.returnLesson = "பாடத்திற்குத் திரும்பு";
TA_Q.integrity = "தேர்வு நேர்மை";
TA_Q.integrityPoints = [
  "தாவல் மாற்றங்கள் பதிவு செய்யப்பட்டு பணியாளர்களுக்குக் காட்டப்படும்.",
  "எச்சரிக்கைகள் முயற்சியைத் தானாக முடிக்காது.",
  "இந்த மாதிரி உலாவியைப் பூட்டாது, மற்ற கருவிகளைத் தடுக்காது.",
];
TA_Q.record = "உங்கள் பதிவு";
TA_Q.previousAttempts = "முந்தைய முயற்சிகள்";
TA_Q.best = "சிறந்த மதிப்பெண்";
TA_Q.warningsLast = "கடைசி முயற்சியின் எச்சரிக்கைகள்";
TA_Q.status = "நிலை";
TA_Q.passed = "தேர்ச்சி";
TA_Q.notPassed = "தேர்ச்சி இல்லை";
TA_Q.questionOf = (n, total) => `கேள்வி ${n}/${total}`;
TA_Q.previous = "முந்தைய";
TA_Q.next = "அடுத்து";
TA_Q.submit = "சமர்ப்பி";
TA_Q.submitAssessment = "தேர்வைச் சமர்ப்பி";
TA_Q.answered = (n, total) => `${total} இல் ${n} பதிலளிக்கப்பட்டது`;
TA_Q.confirmTitle = "தேர்வைச் சமர்ப்பிக்கவா?";
TA_Q.confirmBody = (answered, total) =>
  `${total} கேள்விகளில் ${answered} கேள்விகளுக்குப் பதிலளித்துள்ளீர்கள்.${answered < total ? " பதிலளிக்காத கேள்விகள் தவறு எனக் கணக்கிடப்படும்." : ""} சமர்ப்பித்த பிறகு பதில்களை மாற்ற முடியாது.`;
TA_Q.keepWorking = "தொடரவும்";
TA_Q.monitoring = "தேர்வு கண்காணிப்பு";
TA_Q.tabWarnings = "தாவல் மாற்ற எச்சரிக்கைகள்";
TA_Q.monitoringBody = "இந்தத் தாவலை விட்டு வெளியேறினால் எச்சரிக்கை சேர்க்கப்படும். எண்ணிக்கை பணியாளர்களுக்குத் தெரியும். இது தானாகத் தோல்வியாக்காது.";
TA_Q.aiLocked = "AI உதவியாளர் பூட்டப்பட்டுள்ளது";
TA_Q.tryAsk = "AI உதவியாளரிடம் கேட்க முயற்சி";
TA_Q.resultTitle = (score) => `நீங்கள் ${score}% பெற்றீர்கள்`;
TA_Q.resultBody = (correct, total, mark) => `${total} இல் ${correct} சரியான பதில்கள். தேர்ச்சிக்கு ${mark}%.`;
TA_Q.passedBadge = "தேர்வில் தேர்ச்சி";
TA_Q.failedBadge = "தேர்ச்சி இல்லை";
TA_Q.requirementsComplete = "பாடத் தேவைகள் நிறைவேறின. சான்றிதழைக் கோரலாம்.";
TA_Q.quizPassed = "தேர்வில் தேர்ச்சி. 100% பெற மீதமுள்ள பாடங்களை முடிக்கவும்.";
TA_Q.retryHint = "மீண்டும் முயற்சி செய்யலாம். முதலில் கீழே உள்ள விளக்கங்களைப் படிக்கவும்.";
TA_Q.review = "பதில் மதிப்பாய்வு";
TA_Q.yourAnswer = "உங்கள் பதில்";
TA_Q.correctAnswer = "சரியான பதில்";
TA_Q.notAnswered = "பதிலளிக்கவில்லை";
TA_Q.requestCertificate = "சான்றிதழைக் கோரு";
TA_Q.backToCourse = "பாடத்திற்குத் திரும்பு";
TA_Q.assistantRestored = "உதவியாளர் மீண்டும் இயங்குகிறார்";
TA_Q.assistantRestoredBody = "AI உதவியாளர் மீண்டும் கிடைக்கிறார். தவறிய பதிலைப் பற்றிக் கேளுங்கள்.";
TA_Q.sessionRecord = "அமர்வு பதிவு";
TA_Q.warningsRecorded = "பதிவான எச்சரிக்கைகள்";
TA_Q.answeredLabel = "பதிலளித்த கேள்விகள்";
TA_Q.aiDuring = "தேர்வின் போது AI அணுகல்";
TA_Q.blocked = "தடுக்கப்பட்டது";
TA_Q.informational = "எச்சரிக்கைகள் தகவலுக்கு மட்டுமே. அவை மாணவரைத் தானாகத் தோல்வியாக்கப் பயன்படுத்தப்படுவதில்லை.";
TA_Q.timeLeft = "மீதமுள்ள நேரம்";

export const QUIZ_STRINGS: Record<Language, QuizStrings> = { en: EN_Q, si: SI_Q, ta: TA_Q };
export const quizStrings = (language: Language) => QUIZ_STRINGS[language] ?? EN_Q;

