export default function ProgressBar({ current, total, sections }) {
  const safeCurrent = Math.max(0, current);
  const percent = Math.round(((safeCurrent + 1) / total) * 100);

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-4">
          {sections && (
            <div className="flex items-center gap-1.5">
              {sections.map((s, i) => (
                <span
                  key={s.key}
                  className={`text-xs px-2 py-1 rounded-full font-medium transition-colors ${
                    i < safeCurrent
                      ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : i === safeCurrent
                      ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                      : "bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500"
                  }`}
                >
                  {s.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {percent}%
        </span>
      </div>
      <div className="w-full h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
