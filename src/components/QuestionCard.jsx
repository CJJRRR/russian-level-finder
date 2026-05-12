export default function QuestionCard({
  question,
  index,
  total,
  selected,
  onSelect,
  showExplanation,
  sectionLabel,
}) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {sectionLabel} · {index + 1} / {total}
        </span>
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium ${
            question.level === "A2"
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : question.level === "B1"
              ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
          }`}
        >
          {question.level}
        </span>
      </div>

      <p className="text-lg text-gray-900 dark:text-white mb-6 font-medium">
        {question.question}
      </p>

      {question.passage && (
        <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
          {question.passage}
        </div>
      )}

      <div className="space-y-3" role="radiogroup" aria-label={`Question ${index + 1}`}>
        {question.options.map((option, i) => {
          const isSelected = selected === i;
          const isCorrect = i === question.correctAnswer;
          const showResult = showExplanation && selected !== undefined;

          let className =
            "w-full text-left p-4 rounded-xl border transition-all cursor-pointer";

          if (showResult) {
            if (isCorrect) {
              className +=
                " bg-green-50 border-green-300 dark:bg-green-900/20 dark:border-green-600";
            } else if (isSelected && !isCorrect) {
              className +=
                " bg-red-50 border-red-300 dark:bg-red-900/20 dark:border-red-600";
            } else {
              className +=
                " bg-gray-50 border-gray-200 dark:bg-gray-700/50 dark:border-gray-600 opacity-50";
            }
          } else if (isSelected) {
            className +=
              " bg-blue-50 border-blue-400 dark:bg-blue-900/20 dark:border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800";
          } else {
            className +=
              " bg-gray-50 border-gray-200 hover:border-gray-300 dark:bg-gray-700/50 dark:border-gray-600 dark:hover:border-gray-500";
          }

          return (
            <button
              key={i}
              role="radio"
              aria-checked={isSelected}
              aria-label={`Option ${String.fromCharCode(65 + i)}: ${option}`}
              onClick={() => !showExplanation && onSelect(i)}
              disabled={showExplanation}
              className={className}
            >
              <span className="flex items-start gap-3">
                <span
                  className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                    showResult && isCorrect
                      ? "border-green-500 bg-green-500 text-white"
                      : showResult && isSelected && !isCorrect
                      ? "border-red-500 bg-red-500 text-white"
                      : isSelected
                      ? "border-blue-500 bg-blue-500 text-white"
                      : "border-gray-300 dark:border-gray-500"
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                <span
                  className={`${
                    showResult && isCorrect
                      ? "text-green-800 dark:text-green-300 font-medium"
                      : showResult && isSelected && !isCorrect
                      ? "text-red-800 dark:text-red-300"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {option}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {showExplanation && (
        <div className="mt-5 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="text-sm text-blue-800 dark:text-blue-300">
            <span className="font-semibold">Пояснение: </span>
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
