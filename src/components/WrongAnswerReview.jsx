import { useState, useMemo, useCallback } from "react";
import {
  getWrongAnswerList,
  markReviewed,
  removeWrongAnswer,
  loadWrongAnswers,
} from "../utils/wrongAnswers";
import { caseQuestions, otherGrammarQuestions, allTrainingQuestions } from "../data/questionBank";
import QuestionCard from "./QuestionCard";

// Build a lookup map from question ID to full question object
function buildQuestionLookup() {
  const map = {};
  allTrainingQuestions.forEach((q) => { map[q.id] = q; });
  return map;
}

const questionLookup = buildQuestionLookup();

const caseNames = {
  nominative: "一格",
  genitive: "二格",
  dative: "三格",
  accusative: "四格",
  instrumental: "五格",
  prepositional: "六格",
};

export default function WrongAnswerReview({ onBack }) {
  const [wrongStore, setWrongStore] = useState(() => loadWrongAnswers());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);
  const [filterCase, setFilterCase] = useState("all");

  const wrongList = useMemo(() => {
    const list = getWrongAnswerList();
    if (filterCase === "all") return list;
    return list.filter((w) => w.caseId === filterCase);
  }, [wrongStore, filterCase]);

  const currentEntry = wrongList[currentIndex];
  const question = currentEntry ? questionLookup[currentEntry.questionId] : null;

  const handleSelect = useCallback((optionIndex) => {
    if (!currentEntry) return;
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
    setShowExplanation(true);

    if (question && question.correctAnswer === optionIndex) {
      // User got it right this time — mark as reviewed
      setWrongStore(markReviewed(currentEntry.questionId));
    }
  }, [currentIndex, currentEntry, question]);

  const handleRemove = useCallback(() => {
    if (!currentEntry) return;
    setWrongStore(removeWrongAnswer(currentEntry.questionId));
    // Adjust index
    const newList = getWrongAnswerList();
    if (filterCase !== "all") {
      const filtered = newList.filter((w) => w.caseId === filterCase);
      setCurrentIndex((prev) => Math.min(prev, Math.max(0, filtered.length - 1)));
    } else {
      setCurrentIndex((prev) => Math.min(prev, Math.max(0, newList.length - 1)));
    }
    setAnswers({});
    setShowExplanation(false);
  }, [currentEntry, filterCase]);

  const handleNext = () => {
    if (currentIndex < wrongList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowExplanation(answers[currentIndex + 1] !== undefined);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowExplanation(answers[currentIndex - 1] !== undefined);
    }
  };

  const availableCases = useMemo(() => {
    const allWrong = getWrongAnswerList();
    const cases = new Set();
    allWrong.forEach((w) => { if (w.caseId) cases.add(w.caseId); });
    return Array.from(cases);
  }, [wrongStore]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <button
            onClick={onBack}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            返回题库
          </button>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-slate-500">Wrong Answers</p>
            <h1 className="text-xl font-bold">错题复习</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 space-y-5">
        {/* Filter */}
        {availableCases.length > 1 && (
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">按格筛选</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setFilterCase("all"); setCurrentIndex(0); setAnswers({}); setShowExplanation(false); }}
                className={`rounded-md border px-3 py-1.5 text-sm ${
                  filterCase === "all" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                全部 ({getWrongAnswerList().length})
              </button>
              {availableCases.map((caseId) => {
                const count = getWrongAnswerList().filter((w) => w.caseId === caseId).length;
                return (
                  <button
                    key={caseId}
                    onClick={() => { setFilterCase(caseId); setCurrentIndex(0); setAnswers({}); setShowExplanation(false); }}
                    className={`rounded-md border px-3 py-1.5 text-sm ${
                      filterCase === caseId ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {caseNames[caseId] || caseId} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">
                错题 {wrongList.length} 道 · 当前 {currentIndex + 1} / {wrongList.length}
              </p>
              {currentEntry && (
                <div className="flex items-center gap-2 mt-1">
                  <h2 className="text-lg font-bold">
                    {caseNames[currentEntry.caseId] || currentEntry.topic || "错题"}
                  </h2>
                  {currentEntry.mistakeCount > 1 && (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                      错了 {currentEntry.mistakeCount} 次
                    </span>
                  )}
                  {currentEntry.reviewCount > 0 && (
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">
                      已复习 {currentEntry.reviewCount} 次
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {currentEntry && (
                <button
                  onClick={handleRemove}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  已掌握，移除
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Empty state */}
        {wrongList.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-lg font-semibold text-slate-700">暂无错题</p>
            <p className="mt-2 text-sm text-slate-500">
              {filterCase === "all"
                ? "你在题库训练中答错的题目会出现在这里。"
                : `「${caseNames[filterCase] || filterCase}」暂无错题，请切换筛选或返回训练。`}
            </p>
            <button
              onClick={onBack}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              返回训练
            </button>
          </div>
        ) : !question ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm text-slate-500">
              该错题的原始题目数据未找到（可能已被更新）。请跳过或移除。
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                onClick={handleRemove}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
              >
                移除此题
              </button>
              <button
                onClick={handleNext}
                disabled={currentIndex >= wrongList.length - 1}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                下一题
              </button>
            </div>
          </div>
        ) : (
          <>
            <QuestionCard
              question={question}
              index={currentIndex}
              total={wrongList.length}
              selected={answers[currentIndex]}
              onSelect={handleSelect}
              showExplanation={showExplanation}
              sectionLabel="Wrong Review"
            />

            <div className="flex items-center justify-between">
              <button
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-40"
              >
                上一题
              </button>
              <span className="text-sm text-slate-500">
                {currentIndex + 1} / {wrongList.length}
              </span>
              <button
                onClick={handleNext}
                disabled={currentIndex >= wrongList.length - 1}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                下一题
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
