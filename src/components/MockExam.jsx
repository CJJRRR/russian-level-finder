import { useMemo, useState, useEffect, useCallback } from "react";
import { mockExamPapers } from "../data/examPapers";
import { saveExamResult } from "../utils/examProgress";
import { readStore, writeStore, removeStore } from "../utils/storage";
import QuestionCard from "./QuestionCard";

// ── Draft persistence helpers ─────────────────────────────────────

function draftKey(paperId) {
  return `russian-c1-draft-${paperId}`;
}

function loadDraft(paperId) {
  const data = readStore(draftKey(paperId), null);
  if (!data || typeof data !== "object") return null;
  return data;
}

function saveDraft(paperId, draft) {
  writeStore(draftKey(paperId), draft);
}

function clearDraft(paperId) {
  removeStore(draftKey(paperId));
}

// ── Main component ────────────────────────────────────────────────

export default function MockExam({ paperId, onBack }) {
  const paper =
    mockExamPapers.find((item) => item.id === paperId) || mockExamPapers[0];

  // Load saved draft
  const saved = paper ? loadDraft(paper.id) : null;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState(saved?.answers || {});
  const [showExplanation, setShowExplanation] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [activeTab, setActiveTab] = useState("auto"); // "auto" | "writing" | "listening" | "speaking"

  // Writing state
  const [writingTexts, setWritingTexts] = useState(
    saved?.writingTexts || ["", ""]
  );
  const [writingSelfScore, setWritingSelfScore] = useState(
    saved?.writingSelfScore ?? null
  );

  // Listening/Speaking self-scores
  const [listeningSelfScore, setListeningSelfScore] = useState(
    saved?.listeningSelfScore ?? null
  );
  const [speakingSelfScore, setSpeakingSelfScore] = useState(
    saved?.speakingSelfScore ?? null
  );

  // Auto-save draft on changes
  useEffect(() => {
    if (paper && !submitted) {
      saveDraft(paper.id, {
        answers,
        writingTexts,
        writingSelfScore,
        listeningSelfScore,
        speakingSelfScore,
      });
    }
  }, [
    answers,
    writingTexts,
    writingSelfScore,
    listeningSelfScore,
    speakingSelfScore,
    paper,
    submitted,
  ]);

  const clampScore = (value) => {
    const num = Number(value);
    if (Number.isNaN(num)) return 0;
    return Math.max(0, Math.min(10, Math.round(num)));
  };

  const question = paper?.autoScoredQuestions?.[currentIndex];

  const autoStats = useMemo(() => {
    const qs = paper?.autoScoredQuestions || [];
    let answered = 0, correct = 0;
    let gramAnswered = 0, gramCorrect = 0;
    let readAnswered = 0, readCorrect = 0;
    const gramTotal = qs.filter((q) => q.module !== "reading").length;
    const readTotal = qs.filter((q) => q.module === "reading").length;

    Object.entries(answers).forEach(([index, answer]) => {
      const item = qs[Number(index)];
      if (!item) return;
      answered++;
      const isCorrect = item.correctAnswer === answer;
      if (isCorrect) correct++;
      if (item.module === "reading") {
        readAnswered++;
        if (isCorrect) readCorrect++;
      } else {
        gramAnswered++;
        if (isCorrect) gramCorrect++;
      }
    });

    return {
      answered, correct, total: qs.length,
      grammar: { answered: gramAnswered, correct: gramCorrect, total: gramTotal },
      reading: { answered: readAnswered, correct: readCorrect, total: readTotal },
    };
  }, [answers, paper]);

  // Word counts
  const wordCounts = useMemo(() => {
    return writingTexts.map((text) =>
      text
        .trim()
        .split(/\s+/)
        .filter((w) => w.length > 0).length
    );
  }, [writingTexts]);

  // Total score — grammar out of 35, reading out of 35, subjective out of 30
  const totalScore = useMemo(() => {
    const gramPart = autoStats.grammar.total > 0
      ? Math.round((autoStats.grammar.correct / autoStats.grammar.total) * 35)
      : 0;
    const readPart = autoStats.reading.total > 0
      ? Math.round((autoStats.reading.correct / autoStats.reading.total) * 35)
      : 0;
    return gramPart + readPart + clampScore(writingSelfScore) + clampScore(listeningSelfScore) + clampScore(speakingSelfScore);
  }, [autoStats, writingSelfScore, listeningSelfScore, speakingSelfScore]);

  // Pre-submit validation
  const getValidationWarnings = useCallback(() => {
    const warnings = [];
    const unanswered = autoStats.total - autoStats.answered;
    if (unanswered > 0) {
      warnings.push(`客观题还有 ${unanswered} 题未作答`);
    }
    if (writingTexts[0].trim().length === 0 && writingTexts[1].trim().length === 0) {
      warnings.push("写作任务未开始");
    }
    if (writingSelfScore === null) {
      warnings.push("写作自评分数未填写");
    }
    if (listeningSelfScore === null) {
      warnings.push("听力自评分数未填写");
    }
    if (speakingSelfScore === null) {
      warnings.push("口语自评分数未填写");
    }
    return warnings;
  }, [autoStats, writingTexts, writingSelfScore, listeningSelfScore, speakingSelfScore]);

  const handleSubmit = () => {
    const warnings = getValidationWarnings();
    if (warnings.length > 0) {
      const msg = "以下模块尚未完成：\n\n• " + warnings.join("\n• ") + "\n\n确定要提交吗？";
      if (!window.confirm(msg)) return;
    } else if (!window.confirm("确定要提交本卷吗？")) {
      return;
    }

    const result = {
      id: `result-${Date.now()}`,
      paperId: paper.id,
      paperTitle: paper.title,
      createdAt: new Date().toISOString(),
      autoStats: { answered: autoStats.answered, correct: autoStats.correct, total: autoStats.total },
      moduleScores: {
        grammar: {
          correct: autoStats.grammar.correct,
          total: autoStats.grammar.total,
          score: autoStats.grammar.total > 0 ? Math.round((autoStats.grammar.correct / autoStats.grammar.total) * 35) : 0,
          max: 35,
        },
        reading: {
          correct: autoStats.reading.correct,
          total: autoStats.reading.total,
          score: autoStats.reading.total > 0 ? Math.round((autoStats.reading.correct / autoStats.reading.total) * 35) : 0,
          max: 35,
        },
        writing: { score: clampScore(writingSelfScore), max: 10 },
        listening: { score: clampScore(listeningSelfScore), max: 10 },
        speaking: { score: clampScore(speakingSelfScore), max: 10 },
      },
      selfScores: {
        writing: clampScore(writingSelfScore),
        listening: clampScore(listeningSelfScore),
        speaking: clampScore(speakingSelfScore),
      },
      writingWordCounts: wordCounts,
      totalScore,
    };
    saveExamResult(result);
    clearDraft(paper.id);
    setSubmitted(true);
  };

  const handleWritingChange = (taskIndex, text) => {
    setWritingTexts((prev) => {
      const next = [...prev];
      next[taskIndex] = text;
      return next;
    });
  };

  // ── Submitted result view ───────────────────────────────────────

  if (submitted) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-8 text-slate-950">
        <div className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-6">
          <button
            onClick={onBack}
            className="mb-4 rounded-lg border px-3 py-2 text-sm"
          >
            返回题库
          </button>
          <p className="text-sm uppercase tracking-wide text-slate-500">
            Result
          </p>
          <h1 className="mt-1 text-2xl font-bold">
            {paper.title} 结果报告
          </h1>

          {/* Total score */}
          <div className="mt-6 text-center">
            <p className="text-5xl font-bold text-slate-900">{totalScore}</p>
            <p className="text-sm text-slate-500 mt-1">/ 100 总分估算</p>
          </div>

          {/* Per-module breakdown */}
          <div className="mt-6 grid gap-3 md:grid-cols-5">
            <ModuleScoreCard label="词汇语法" score={autoStats.grammar.correct} max={autoStats.grammar.total} />
            <ModuleScoreCard label="阅读" score={autoStats.reading.correct} max={autoStats.reading.total} />
            <ModuleScoreCard label="写作" score={clampScore(writingSelfScore)} max={10} />
            <ModuleScoreCard label="听力" score={clampScore(listeningSelfScore)} max={10} />
            <ModuleScoreCard label="口语" score={clampScore(speakingSelfScore)} max={10} />
          </div>

          {/* Completion status */}
          <div className="mt-6 rounded-lg bg-slate-50 p-4 text-sm">
            <p className="font-semibold text-slate-900 mb-2">完成状态</p>
            <div className="grid grid-cols-2 gap-2">
              <span>词汇语法：{autoStats.grammar.answered}/{autoStats.grammar.total} 已答，{autoStats.grammar.correct} 正确</span>
              <span>阅读：{autoStats.reading.answered}/{autoStats.reading.total} 已答，{autoStats.reading.correct} 正确</span>
              <span>写作：{wordCounts[0]}+{wordCounts[1]} 词</span>
              <span>总客观题：{autoStats.answered}/{autoStats.total}</span>
            </div>
          </div>

          {/* Next-step advice */}
          <div className="mt-4 rounded-lg bg-blue-50 border border-blue-200 p-4 text-sm text-blue-900">
            <p className="font-semibold mb-2">下一步建议</p>
            <ul className="space-y-1 list-disc list-inside">
              {totalScore >= 70 ? (
                <>
                  <li>成绩良好，可以尝试更高难度的模拟卷</li>
                  <li>建议复习错题，巩固薄弱知识点</li>
                </>
              ) : (
                <>
                  <li>建议回到 Case Bank 针对格变化进行专项训练</li>
                  <li>阅读部分建议先做精读练习，再重做本卷</li>
                  <li>写作部分建议参考范文结构，练习论证逻辑</li>
                </>
              )}
              <li>可以在题库中查看错题复习，针对性提高</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // ── Main exam view ──────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 text-slate-950">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-4">
          <div>
            <button
              onClick={onBack}
              className="mb-2 rounded-lg border px-3 py-2 text-sm"
            >
              返回题库
            </button>
            <h1 className="text-xl font-bold">{paper.title}</h1>
            <p className="text-sm text-slate-600">{paper.description}</p>
          </div>
          <button
            onClick={handleSubmit}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            提交本卷
          </button>
        </div>

        {/* Module tabs */}
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            { key: "auto", label: `词汇语法/阅读 (${autoStats.answered}/${autoStats.total})` },
            { key: "writing", label: `写作 (${wordCounts[0] + wordCounts[1]}词)` },
            { key: "listening", label: "听力 (自练)" },
            { key: "speaking", label: "口语 (自练)" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                activeTab === tab.key
                  ? "border-blue-600 bg-blue-50 text-blue-900"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Auto-scored questions tab */}
        {activeTab === "auto" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">
                客观题 {autoStats.answered}/{autoStats.total} · 正确{" "}
                {autoStats.correct}
              </p>
            </div>
            {question ? (
              <QuestionCard
                question={question}
                index={currentIndex}
                total={paper.autoScoredQuestions.length}
                selected={answers[currentIndex]}
                onSelect={(answer) => {
                  setAnswers((prev) => ({ ...prev, [currentIndex]: answer }));
                  setShowExplanation(true);
                }}
                showExplanation={showExplanation}
                sectionLabel={
                  question.module === "reading" ? "Reading" : "Lexico-Grammar"
                }
              />
            ) : (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                本卷暂无客观题
              </div>
            )}
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setCurrentIndex((prev) => Math.max(0, prev - 1));
                  setShowExplanation(
                    answers[currentIndex - 1] !== undefined
                  );
                }}
                disabled={currentIndex === 0}
                className="rounded-lg bg-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40"
              >
                上一题
              </button>
              <span className="text-sm text-slate-500">
                {currentIndex + 1} / {paper.autoScoredQuestions.length}
              </span>
              <button
                onClick={() => {
                  setCurrentIndex((prev) =>
                    Math.min(
                      paper.autoScoredQuestions.length - 1,
                      prev + 1
                    )
                  );
                  setShowExplanation(
                    answers[currentIndex + 1] !== undefined
                  );
                }}
                disabled={
                  currentIndex >= paper.autoScoredQuestions.length - 1
                }
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                下一题
              </button>
            </div>
          </div>
        )}

        {/* Writing tab */}
        {activeTab === "writing" && (
          <div className="space-y-4">
            {(paper.writingTasks || []).map((task, taskIdx) => (
              <div
                key={task.id || taskIdx}
                className="rounded-lg border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">
                    Задание {taskIdx + 1}: {task.prompt?.slice(0, 60)}...
                  </h3>
                  <span
                    className={`text-sm font-medium ${
                      wordCounts[taskIdx] >= 150
                        ? "text-green-600"
                        : "text-slate-400"
                    }`}
                  >
                    {wordCounts[taskIdx]} 词
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-3">
                  {task.prompt}
                </p>
                {task.criteria && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {task.criteria.map((c, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                )}
                <textarea
                  value={writingTexts[taskIdx]}
                  onChange={(e) =>
                    handleWritingChange(taskIdx, e.target.value)
                  }
                  rows={8}
                  placeholder="在此输入俄语作文..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm leading-relaxed resize-y focus:ring-2 focus:ring-blue-300 focus:border-blue-400 outline-none"
                />
              </div>
            ))}

            {/* Writing self-score */}
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="font-semibold mb-2">写作自评 (0-10)</h3>
              <p className="text-xs text-slate-500 mb-3">
                根据结构、论证、词汇、语法准确性自评。
              </p>
              <div className="flex gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                  <button
                    key={v}
                    onClick={() => setWritingSelfScore(v)}
                    className={`w-10 h-10 rounded-lg border text-sm font-medium ${
                      writingSelfScore === v
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Listening tab */}
        {activeTab === "listening" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">自练模式</p>
              <p className="mt-1">
                本模块为自主练习，不包含官方音频材料。请自行寻找对应难度的俄语音频（如新闻广播、学术讲座），完成以下任务后自评。
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="font-semibold mb-3">听力任务</h3>
              <ul className="space-y-3 text-sm text-slate-700">
                {(paper.listeningTasks || []).map((task, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span>{typeof task === "string" ? task : task.prompt || JSON.stringify(task)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="font-semibold mb-2">听力自评 (0-10)</h3>
              <p className="text-xs text-slate-500 mb-3">
                根据理解程度、关键信息捕捉自评。
              </p>
              <div className="flex gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                  <button
                    key={v}
                    onClick={() => setListeningSelfScore(v)}
                    className={`w-10 h-10 rounded-lg border text-sm font-medium ${
                      listeningSelfScore === v
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Speaking tab */}
        {activeTab === "speaking" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">自练模式</p>
              <p className="mt-1">
                本模块为自主练习，不包含官方录音或评分系统。请自行练习口语表达后自评。
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <h3 className="font-semibold mb-3">口语任务</h3>
              <ul className="space-y-3 text-sm text-slate-700">
                {(paper.speakingTasks || []).map((task, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold">
                      {i + 1}
                    </span>
                    <span>{typeof task === "string" ? task : task.prompt || JSON.stringify(task)}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <h3 className="font-semibold mb-2">口语自评 (0-10)</h3>
              <p className="text-xs text-slate-500 mb-3">
                根据流利度、准确度、表达深度自评。
              </p>
              <div className="flex gap-2 flex-wrap">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => (
                  <button
                    key={v}
                    onClick={() => setSpeakingSelfScore(v)}
                    className={`w-10 h-10 rounded-lg border text-sm font-medium ${
                      speakingSelfScore === v
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────

function ModuleScoreCard({ label, score, max }) {
  const pct = max > 0 ? Math.round((score / max) * 100) : 0;
  return (
    <div className="rounded-lg bg-slate-50 p-3 text-center">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-bold mt-1">
        {score}
        <span className="text-xs font-normal text-slate-400">/{max}</span>
      </p>
      <div className="mt-2 h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${
            pct >= 70 ? "bg-green-500" : pct >= 50 ? "bg-amber-500" : "bg-red-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
