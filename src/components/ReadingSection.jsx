import { useState } from "react";
import { readingTexts } from "../data/readingTexts";
import QuestionCard from "./QuestionCard";

export default function ReadingSection({ onComplete }) {
  const [textIndex, setTextIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // key: "textIdx-qIdx"
  const [showExplanation, setShowExplanation] = useState(false);
  const [showText, setShowText] = useState(true);

  const text = readingTexts[textIndex];
  const question = text.questions[questionIndex];
  const globalQuestionIndex = getGlobalIndex(textIndex, questionIndex);
  const totalQuestions = readingTexts.reduce(
    (sum, t) => sum + t.questions.length,
    0
  );

  function getGlobalIndex(ti, qi) {
    let idx = 0;
    for (let i = 0; i < ti; i++) {
      idx += readingTexts[i].questions.length;
    }
    return idx + qi;
  }

  const key = `${textIndex}-${questionIndex}`;

  const handleSelect = (optionIndex) => {
    setAnswers((prev) => ({ ...prev, [key]: optionIndex }));
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (questionIndex < text.questions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
      setShowExplanation(false);
      setShowText(false);
    } else if (textIndex < readingTexts.length - 1) {
      setTextIndex((prev) => prev + 1);
      setQuestionIndex(0);
      setShowExplanation(false);
      setShowText(true); // Show new text
    } else {
      // Complete - collect all answers in flat array
      const flatAnswers = [];
      readingTexts.forEach((t, ti) => {
        t.questions.forEach((_, qi) => {
          flatAnswers.push(answers[`${ti}-${qi}`]);
        });
      });
      onComplete(flatAnswers);
    }
  };

  const handlePrev = () => {
    if (questionIndex > 0) {
      setQuestionIndex((prev) => prev - 1);
      setShowExplanation(true);
      setShowText(false);
    } else if (textIndex > 0) {
      const prevTextIdx = textIndex - 1;
      const prevQIdx = readingTexts[prevTextIdx].questions.length - 1;
      setTextIndex(prevTextIdx);
      setQuestionIndex(prevQIdx);
      setShowExplanation(true);
      setShowText(false);
    }
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Reading · Чтение
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
          Текст {textIndex + 1} из {readingTexts.length} · Вопрос{" "}
          {globalQuestionIndex + 1} из {totalQuestions}
        </p>
        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-300"
            style={{ width: `${(answeredCount / totalQuestions) * 100}%` }}
          />
        </div>
      </div>

      {/* Text passage */}
      {(showText || answers[`${textIndex}-0`] === undefined) && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {text.title}
            </h3>
            <span
              className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                text.level === "A2/B1"
                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                  : text.level === "B1/B2"
                  ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                  : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
              }`}
            >
              {text.level}
            </span>
          </div>
          <div className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line text-sm md:text-base">
            {text.text}
          </div>
          <button
            onClick={() => setShowText(false)}
            className="mt-4 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Скрыть текст ↑
          </button>
        </div>
      )}

      {!showText && answers[`${textIndex}-0`] !== undefined && (
        <button
          onClick={() => setShowText(true)}
          className="mb-4 text-sm text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          Показать текст ↓
        </button>
      )}

      {/* Question */}
      <QuestionCard
        question={question}
        index={questionIndex}
        total={text.questions.length}
        selected={answers[key]}
        onSelect={handleSelect}
        showExplanation={showExplanation}
        sectionLabel={`Reading · ${text.title}`}
      />

      <div className="flex items-center justify-between mt-6">
        <button
          onClick={handlePrev}
          disabled={textIndex === 0 && questionIndex === 0}
          className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          ← Назад
        </button>
        <button
          onClick={handleNext}
          disabled={answers[key] === undefined}
          className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg disabled:opacity-40 hover:bg-blue-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {textIndex === readingTexts.length - 1 &&
          questionIndex === text.questions.length - 1
            ? "Завершить раздел →"
            : "Далее →"}
        </button>
      </div>
    </div>
  );
}
