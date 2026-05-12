import {
  calculateGrammarScore,
  calculateVocabularyScore,
  calculateReadingScore,
  calculateWritingScore,
  determineLevel,
  getSkillTagAnalysis,
  getRecommendations,
} from "../data/scoring";
import { grammarQuestions } from "../data/grammarQuestions";
import { vocabularyQuestions } from "../data/vocabularyQuestions";
import { readingTexts } from "../data/readingTexts";

const levelColors = {
  A2: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  "A2+": "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  B1: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  "B1+": "bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-400",
  "B2-": "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  B2: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  "B2+": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
};

const tagNames = {
  cases: "名词格变化 Cases",
  prepositions: "前置词 Prepositions",
  "verb-tense": "动词时态 Verb Tense",
  aspect: "动词体 Aspect",
  "motion-verbs": "运动动词 Motion Verbs",
  conjunctions: "连接词 Conjunctions",
  "short-adjectives": "短尾形容词 Short Adj.",
  comparative: "比较级 Comparative",
  infinitive: "不定式 Infinitive",
  quantifiers: "数量词 Quantifiers",
  "verb-basics": "动词基础 Verb Basics",
  subjunctive: "虚拟语气 Subjunctive",
  participles: "分词 Participles",
  gerunds: "副动词 Gerunds",
  "passive-voice": "被动态 Passive",
  "complex-sentences": "复杂句 Complex Sent.",
  "common-words": "常用词汇 Common Vocab",
  synonyms: "近义词 Synonyms",
  antonyms: "反义词 Antonyms",
  "verb-collocations": "动词搭配 Collocations",
  idioms: "习语 Idioms",
  "abstract-words": "抽象词汇 Abstract",
  prefixes: "前缀动词 Prefix Verbs",
  "topic-vocabulary": "话题词汇 Topic Vocab",
  "academic-vocab": "学术词汇 Academic",
  "word-groups": "词汇分类 Word Groups",
  "reading-detail": "细节理解 Detail",
  "reading-inference": "推理推断 Inference",
  "reading-main-idea": "主旨大意 Main Idea",
  "reading-analysis": "分析 Analysis",
};

function ScoreBar({ label, score, max, color }) {
  const pct = Math.round((score / max) * 100);
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </span>
        <span className="text-sm font-bold text-gray-900 dark:text-white">
          {score} / {max}
        </span>
      </div>
      <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function ResultsPage({ results, onRestart }) {
  const safeResults = results || {};
  const grammarAnswers = safeResults.grammarAnswers || null;
  const vocabAnswers = safeResults.vocabAnswers || null;
  const readingAnswers = safeResults.readingAnswers || null;
  const writingTexts = safeResults.writingTexts || null;
  const checklistResults = safeResults.checklistResults || null;

  const grammarResult = calculateGrammarScore(grammarAnswers, grammarQuestions);
  const vocabResult = calculateVocabularyScore(vocabAnswers, vocabularyQuestions);
  const readingResult = calculateReadingScore(readingAnswers, readingTexts);
  const writingResult = calculateWritingScore(writingTexts, checklistResults);

  const totalScore =
    grammarResult.score +
    vocabResult.score +
    readingResult.score +
    writingResult.score;

  const level = determineLevel(totalScore);
  const allTags = getSkillTagAnalysis(
    grammarResult.details,
    vocabResult.details,
    readingResult.details
  );
  const weakTags = allTags.filter((t) => t.accuracy < 0.7);
  const recommendations = getRecommendations(level, weakTags);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-10">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          Diagnostic Report
        </p>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Ваш результат
        </h1>
        <div
          className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl ${levelColors[level] || levelColors["B1"]}`}
        >
          <span className="text-4xl font-extrabold">{level}</span>
          <span className="text-sm font-medium opacity-80">уровень</span>
        </div>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
          Общий балл:{" "}
          <span className="font-bold text-gray-900 dark:text-white">
            {totalScore}
          </span>{" "}
          / {grammarResult.maxScore + vocabResult.maxScore + readingResult.maxScore + writingResult.maxScore}
        </p>
      </div>

      {/* Score Breakdown */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
          Разбивка по разделам
        </h2>
        <div className="space-y-5">
          <ScoreBar
            label="Grammar · Грамматика"
            score={grammarResult.score}
            max={grammarResult.maxScore}
            color="bg-amber-500"
          />
          <ScoreBar
            label="Vocabulary · Лексика"
            score={vocabResult.score}
            max={vocabResult.maxScore}
            color="bg-purple-500"
          />
          <ScoreBar
            label="Reading · Чтение"
            score={readingResult.score}
            max={readingResult.maxScore}
            color="bg-emerald-500"
          />
          <ScoreBar
            label="Writing · Письмо (грубо)"
            score={writingResult.score}
            max={20}
            color="bg-rose-500"
          />
        </div>
      </div>

      {/* Writing Details */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Детали Writing
        </h2>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-500 dark:text-gray-400">Задание 1 (слов)</p>
            <p className="font-bold text-gray-900 dark:text-white text-lg">
              {writingResult.words1}
              <span className="text-xs font-normal text-gray-400 ml-1">
                / 80 нужно
              </span>
            </p>
            <p
              className={`text-xs mt-1 ${
                writingResult.words1 >= 80
                  ? "text-green-600 dark:text-green-400"
                  : "text-gray-400"
              }`}
            >
              {writingResult.words1 >= 80 ? "+5 баллов" : "+0 баллов"}
            </p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-500 dark:text-gray-400">Задание 2 (слов)</p>
            <p className="font-bold text-gray-900 dark:text-white text-lg">
              {writingResult.words2}
              <span className="text-xs font-normal text-gray-400 ml-1">
                / 150 нужно
              </span>
            </p>
            <p
              className={`text-xs mt-1 ${
                writingResult.words2 >= 150
                  ? "text-green-600 dark:text-green-400"
                  : "text-gray-400"
              }`}
            >
              {writingResult.words2 >= 150 ? "+7 баллов" : "+0 баллов"}
            </p>
          </div>
          <div className="col-span-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
            <p className="text-gray-500 dark:text-gray-400">Self-check пункты</p>
            <p className="font-bold text-gray-900 dark:text-white text-lg">
              {writingResult.checklistCount}{" "}
              <span className="text-xs font-normal text-gray-400">
                / 5 отмечено → +{Math.min(writingResult.checklistCount, 5)}{" "}
                баллов
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Skill Tag Analysis */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Анализ навыков (Skill Tags)
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
          Правильные ответы по каждому навыку · сортировка от слабого к сильному
        </p>
        <div className="space-y-3">
          {allTags.map((tag) => (
            <div key={tag.tag}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                  {tagNames[tag.tag] || tag.tag}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {tag.correct}/{tag.total} ({Math.round(tag.accuracy * 100)}%)
                </span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    tag.accuracy >= 0.8
                      ? "bg-green-500"
                      : tag.accuracy >= 0.5
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{ width: `${tag.accuracy * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weak Points */}
      {weakTags.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-200 dark:border-red-800 p-6 md:p-8 mb-6">
          <h2 className="text-lg font-semibold text-red-800 dark:text-red-300 mb-4">
            Основные слабые стороны
          </h2>
          <div className="space-y-3">
            {weakTags.slice(0, 5).map((tag) => (
              <div
                key={tag.tag}
                className="flex items-center gap-3 text-sm text-red-700 dark:text-red-300"
              >
                <span className="w-2 h-2 rounded-full bg-red-400 flex-shrink-0" />
                <span className="font-medium">
                  {tagNames[tag.tag] || tag.tag}
                </span>
                <span className="text-red-500 text-xs ml-auto">
                  {Math.round(tag.accuracy * 100)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Рекомендуемый план обучения
        </h2>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-3">
            Что изучать
          </h3>
          <ul className="space-y-2">
            {recommendations.focusAreas.map((area, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
                <span className="text-blue-500 mt-0.5 flex-shrink-0">▸</span>
                {area}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-3">
            Расписание на каждый день
          </h3>
          <ul className="space-y-2">
            {recommendations.studyPlan.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-gray-600 dark:text-gray-300">
                <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Restart */}
      <div className="text-center mt-8 mb-16">
        <button
          onClick={() => onRestart(true)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-medium rounded-xl transition-colors cursor-pointer"
        >
          Пройти тест заново
        </button>
      </div>
    </div>
  );
}
