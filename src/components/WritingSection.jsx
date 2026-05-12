import { useState } from "react";
import { writingPrompts, writingChecklist } from "../data/writingPrompts";

export default function WritingSection({ onComplete }) {
  const [taskIndex, setTaskIndex] = useState(0);
  const [texts, setTexts] = useState(["", ""]);
  const [checklist, setChecklist] = useState([false, false, false, false, false]);
  const [saved, setSaved] = useState(false);

  const prompt = writingPrompts[taskIndex];
  const currentText = texts[taskIndex];

  const wordCount = currentText
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

  const handleTextChange = (e) => {
    const newTexts = [...texts];
    newTexts[taskIndex] = e.target.value;
    setTexts(newTexts);
    setSaved(false);
  };

  const handleChecklistToggle = (index) => {
    const newChecklist = [...checklist];
    newChecklist[index] = !newChecklist[index];
    setChecklist(newChecklist);
  };

  const handleSaveAndNext = () => {
    if (taskIndex === 0) {
      setTaskIndex(1);
      setSaved(false);
    } else {
      onComplete(texts, checklist);
    }
  };

  const handlePrev = () => {
    if (taskIndex > 0) {
      setTaskIndex(0);
      setSaved(true);
    }
  };

  const canProceed = wordCount >= prompt.minWords;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Writing · Письмо
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Задание {taskIndex + 1} из {writingPrompts.length}
        </p>
        <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-rose-500 rounded-full transition-all duration-300"
            style={{ width: `${((taskIndex + 1) / writingPrompts.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {prompt.title}
          </h3>
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400">
            {prompt.minWords}–{prompt.maxTarget} слов
          </span>
        </div>

        <p className="text-gray-700 dark:text-gray-300 mb-2 text-sm">
          {prompt.instruction}
        </p>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-xs">
          {prompt.instructionRu}
        </p>

        <textarea
          value={currentText}
          onChange={handleTextChange}
          placeholder="Пишите здесь... (пишите по-русски)"
          rows={10}
          className="w-full p-4 rounded-xl border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 resize-y focus:ring-2 focus:ring-blue-300 dark:focus:ring-blue-700 focus:border-blue-400 outline-none transition-all text-sm leading-relaxed"
        />

        <div className="flex items-center justify-between mt-3">
          <span
            className={`text-sm font-medium ${
              wordCount >= prompt.minWords
                ? "text-green-600 dark:text-green-400"
                : "text-gray-400 dark:text-gray-500"
            }`}
          >
            {wordCount} слов
            {wordCount >= prompt.minWords &&
              wordCount <= prompt.maxTarget + 50 &&
              " ✓"}
          </span>
          <span className="text-xs text-gray-400">
            мин. {prompt.minWords} слов
          </span>
        </div>
      </div>

      {/* Checklist - only on second task */}
      {taskIndex === 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8 mb-6">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">
            Самопроверка (Self-check)
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
            Отметьте то, что вы выполнили в обоих текстах. Каждый пункт = +1
            балл (макс. {writingChecklist.length}).
          </p>
          <div className="space-y-3">
            {writingChecklist.map((item, i) => (
              <label
                key={item.id}
                className="flex items-start gap-3 cursor-pointer group"
              >
                <input
                  type="checkbox"
                  checked={checklist[i]}
                  onChange={() => handleChecklistToggle(i)}
                  className="mt-1 w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <span
                  className={`text-sm ${
                    checklist[i]
                      ? "text-green-700 dark:text-green-400 font-medium"
                      : "text-gray-600 dark:text-gray-300"
                  }`}
                >
                  {item.label}
                </span>
              </label>
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-4">
            Отмечено: {checklist.filter(Boolean).length} /{" "}
            {writingChecklist.length}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between mt-6">
        <button
          onClick={handlePrev}
          disabled={taskIndex === 0}
          className="px-5 py-2.5 text-sm font-medium text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg disabled:opacity-30 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          ← Назад
        </button>
        <span className="text-sm text-gray-400">Задание {taskIndex + 1}</span>
        <button
          onClick={handleSaveAndNext}
          disabled={!canProceed}
          className="px-5 py-2.5 text-sm font-medium text-white bg-blue-600 rounded-lg disabled:opacity-40 hover:bg-blue-700 transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          {taskIndex === 0 ? "Следующее задание →" : "Завершить тест →"}
        </button>
      </div>
    </div>
  );
}
