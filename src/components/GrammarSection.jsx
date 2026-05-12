import { useState } from "react";
import { grammarQuestions } from "../data/grammarQuestions";
import QuestionCard from "./QuestionCard";

export default function GrammarSection({ onComplete }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);

  const question = grammarQuestions[currentIndex];

  const handleSelect = (optionIndex) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
    setShowExplanation(true);
  };

  const handleNext = () => {
    if (currentIndex < grammarQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowExplanation(false);
    } else {
      // Collect answers in order
      const orderedAnswers = grammarQuestions.map((_, i) => answers[i]);
      onComplete(orderedAnswers);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowExplanation(true); // Show explanation for previously answered
    }
  };

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Grammar · Грамматика
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Отвечено: {answeredCount} / {grammarQuestions.length}
        </p>
        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-500 rounded-full transition-all duration-300"
            style={{
              width: `${(answeredCount / grammarQuestions.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <QuestionCard
        question={question}
        index={currentIndex}
        total={grammarQuestions.length}
        selected={answers[currentIndex]}
        onSelect={handleSelect}
        showExplanation={showExplanation}
        sectionLabel="Grammar"
      />

      <div className="flex items-center justify-between mt-6">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          ← Назад
        </button>
        <span className="text-sm text-gray-400">
          {currentIndex + 1} из {grammarQuestions.length}
        </span>
        <button
          onClick={handleNext}
          disabled={answers[currentIndex] === undefined}
          className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg disabled:opacity-40 hover:bg-blue-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {currentIndex === grammarQuestions.length - 1
            ? "Завершить раздел →"
            : "Далее →"}
        </button>
      </div>
    </div>
  );
}
