import { useEffect, useMemo, useRef, useState } from "react";
import {
  allTrainingQuestions,
  bankStats,
  caseCatalog,
  caseQuestions,
  officialSamplePapers,
  otherGrammarQuestions,
  simulatedPaperIndex,
} from "../data/questionBank";
import { paperSources } from "../data/paperSources";
import { getLatestExamResult } from "../utils/examProgress";
import {
  classifyImportedText,
  loadPaperImports,
  savePaperImport,
} from "../utils/paperImport";
import { recordAttempt } from "../utils/wrongAnswers";
import { addWrongAnswer } from "../utils/wrongAnswers";
import QuestionCard from "./QuestionCard";

const BANKS = [
  { id: "all", label: "总题库", description: "六格专项 + 其他语法" },
  { id: "cases", label: "语法格", description: "每个格 100 道" },
  { id: "grammar", label: "其他语法", description: "200 道 C1 高频语法" },
];

export default function TrainingBank({
  initialBank = "cases",
  initialFocus = "questions",
  onStartMockExam,
  onBack,
  onOpenWrongReview,
}) {
  const paperSectionRef = useRef(null);
  const [bank, setBank] = useState(initialBank);
  const [caseId, setCaseId] = useState("all");
  const [level, setLevel] = useState("all");
  const [paperGroup, setPaperGroup] = useState("all");
  const [paperModule, setPaperModule] = useState("all");
  const [importPaperGroup, setImportPaperGroup] = useState("user-import");
  const [importModule, setImportModule] = useState("lexico-grammar");
  const [sourceTitle, setSourceTitle] = useState("User-provided TRKI-3 paper");
  const [rawImportText, setRawImportText] = useState("");
  const [imports, setImports] = useState(() => loadPaperImports());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showExplanation, setShowExplanation] = useState(false);

  useEffect(() => {
    if (initialFocus === "papers") {
      paperSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [initialFocus]);

  const questions = useMemo(() => {
    let base =
      bank === "cases"
        ? caseQuestions
        : bank === "grammar"
        ? otherGrammarQuestions
        : allTrainingQuestions;

    if (caseId !== "all") {
      base = base.filter((question) => question.caseId === caseId);
    }

    if (level !== "all") {
      base = base.filter((question) => question.level === level);
    }

    return base;
  }, [bank, caseId, level]);

  const question = questions.length > 0 ? (questions[currentIndex] ?? questions[0]) : null;
  const answeredCount = Object.keys(answers).length;
  const correctCount = Object.entries(answers).filter(([index, answer]) => {
    const item = questions[Number(index)];
    return item && item.correctAnswer === answer;
  }).length;
  const paperCatalog = [...officialSamplePapers, ...simulatedPaperIndex];
  const visiblePapers = paperCatalog.filter((paper) => {
    const groupMatches = paperGroup === "all" || paper.type === paperGroup;
    const moduleMatches =
      paperModule === "all" ||
      paper.modules.some((module) => module.module === paperModule);
    return groupMatches && moduleMatches;
  });

  const resetSession = () => {
    setCurrentIndex(0);
    setAnswers({});
    setShowExplanation(false);
  };

  const updateBank = (nextBank) => {
    setBank(nextBank);
    setCaseId("all");
    resetSession();
  };

  const updateCase = (nextCase) => {
    setCaseId(nextCase);
    resetSession();
  };

  const updateLevel = (nextLevel) => {
    setLevel(nextLevel);
    resetSession();
  };

  const handleSelect = (optionIndex) => {
    setAnswers((prev) => ({ ...prev, [currentIndex]: optionIndex }));
    setShowExplanation(true);

    // Record attempt and wrong answer
    if (question) {
      const isCorrect = question.correctAnswer === optionIndex;
      const attemptData = {
        questionId: question.id,
        selectedAnswer: optionIndex,
        correctAnswer: question.correctAnswer,
        isCorrect,
        caseId: question.caseId || null,
        topic: question.topic || question.topicLabel || null,
        level: question.level || null,
        source: question.sourceType || null,
        bank: bank,
      };
      recordAttempt(attemptData);
      if (!isCorrect) {
        addWrongAnswer(attemptData);
      }
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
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

  const handleImport = () => {
    if (!rawImportText.trim()) return;
    const questions = classifyImportedText({
      paperGroup: importPaperGroup,
      module: importModule,
      sourceTitle,
      rawText: rawImportText,
    });
    const record = {
      id: `paper-import-${Date.now()}`,
      paperGroup: importPaperGroup,
      module: importModule,
      sourceTitle,
      importedAt: new Date().toISOString(),
      questionCount: questions.length,
      questions,
    };
    setImports(savePaperImport(record));
    setRawImportText("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <button
            onClick={() => {
              if (answeredCount > 0 && !window.confirm("确定要返回首页吗？当前训练进度将丢失。")) return;
              onBack();
            }}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            返回首页
          </button>
          <div className="text-right">
            <p className="text-xs uppercase tracking-wide text-slate-500">TRKI-3 / C1</p>
            <h1 className="text-xl font-bold">俄语语法格与综合语法题库</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[320px_1fr]">
        <aside className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">训练模式</h2>
            <div className="grid gap-2">
              {BANKS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => updateBank(item.id)}
                  className={`rounded-lg border px-3 py-3 text-left transition ${
                    bank === item.id
                      ? "border-blue-600 bg-blue-50 text-blue-900"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className="text-xs text-slate-500">{item.description}</span>
                </button>
              ))}
              <button
                onClick={() => onOpenWrongReview?.()}
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-left hover:bg-red-100 transition"
              >
                <span className="block text-sm font-semibold text-red-700">错题复习</span>
                <span className="text-xs text-red-500">只练习做错过的题</span>
              </button>
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">格筛选</h2>
            <select
              value={caseId}
              onChange={(event) => updateCase(event.target.value)}
              disabled={bank === "grammar"}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm disabled:bg-slate-100"
            >
              <option value="all">全部格</option>
              {caseCatalog.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title} · {item.count}题
                </option>
              ))}
            </select>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">难度</h2>
            <div className="grid grid-cols-4 gap-2">
              {["all", "B1", "B2", "C1"].map((item) => (
                <button
                  key={item}
                  onClick={() => updateLevel(item)}
                  className={`rounded-md border px-2 py-2 text-sm ${
                    level === item
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  {item === "all" ? "全部" : item}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">题库规模</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">六格专项</dt>
                <dd className="font-semibold">{bankStats.caseTotal}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">其他语法</dt>
                <dd className="font-semibold">{bankStats.otherGrammarTotal}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2">
                <dt className="text-slate-900">当前筛选</dt>
                <dd className="font-semibold">{questions.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">官方样卷</dt>
                <dd className="font-semibold">{bankStats.officialSampleTotal}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">原创模拟卷</dt>
                <dd className="font-semibold">{bankStats.simulatedPaperTotal}</dd>
              </div>
            </dl>
          </section>
        </aside>

        <section className="space-y-5">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm text-slate-500">
                  已答 {answeredCount} / {questions.length} · 正确 {correctCount}
                </p>
                <h2 className="text-lg font-bold">
                  {question?.caseName || question?.topicLabel || "训练题"}
                </h2>
              </div>
              <button
                onClick={resetSession}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100"
              >
                重置本轮
              </button>
            </div>
          </div>

          {questions.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="text-lg font-semibold text-slate-700">当前筛选无匹配题目</p>
              <p className="mt-2 text-sm text-slate-500">
                请调整「格筛选」或「难度」条件，或重置筛选。
              </p>
              <button
                onClick={() => { setCaseId("all"); setLevel("all"); resetSession(); }}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                重置筛选
              </button>
            </div>
          ) : (
            <>
              <QuestionCard
                question={question}
                index={currentIndex}
                total={questions.length}
                selected={answers[currentIndex]}
                onSelect={handleSelect}
                showExplanation={showExplanation}
                sectionLabel={bank === "cases" ? "Cases" : "Grammar"}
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
                  {currentIndex + 1} / {questions.length}
                </span>
                <button
                  onClick={handleNext}
                  disabled={currentIndex >= questions.length - 1}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
                >
                  下一题
                </button>
              </div>
            </>
          )}

          <section ref={paperSectionRef} className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Papers</p>
                <h2 className="text-lg font-bold">官方样卷与原创模拟卷</h2>
              </div>
              <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800">
                {bankStats.officialSampleTotal} 套官方样卷索引 · {bankStats.simulatedPaperTotal} 套模拟卷
              </span>
            </div>
            <div className="mb-4 grid gap-3 rounded-lg bg-slate-50 p-4 md:grid-cols-3">
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">目录</span>
                <select
                  value={paperGroup}
                  onChange={(event) => setPaperGroup(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="all">全部目录</option>
                  <option value="official-sample">官方公开样卷</option>
                  <option value="simulated">原创模拟卷</option>
                </select>
              </label>
              <label className="text-sm">
                <span className="mb-1 block font-medium text-slate-700">模块</span>
                <select
                  value={paperModule}
                  onChange={(event) => setPaperModule(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                >
                  <option value="all">全部模块</option>
                  {bankStats.modules.map((module) => (
                    <option key={module.id} value={module.id}>
                      {module.zh} · {module.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-3 text-sm text-slate-600">
                <p className="font-semibold text-slate-900">导入策略</p>
                <p className="mt-1">
                  官方公开材料用于分析题型；模拟卷使用原创题目贴合结构，不直接搬运原文。
                </p>
              </div>
            </div>
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
              <p className="font-semibold">目录说明</p>
              <p className="mt-1">
                官方样卷目录只索引公开来源；原创模拟卷目录用于生成 5 套贴近样卷结构的全模块模拟题。
                你仍可粘贴自己的材料进行本地分析和分类。
              </p>
            </div>
            <div className="mb-4 rounded-lg border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-900">已发现来源索引</h3>
              <div className="mt-3 grid gap-3">
                {paperSources.map((source) => (
                  <div key={source.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium text-slate-900">{source.title}</p>
                      <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                        {source.sourceType}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-600">{source.organization}</p>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 inline-block text-blue-700 hover:underline"
                    >
                      打开来源
                    </a>
                    <p className="mt-2 text-xs text-slate-500">{source.note}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mb-4 rounded-lg border border-slate-200 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-slate-900">粘贴材料并自动初步分类</h3>
                <span className="text-sm text-slate-500">已导入 {imports.length} 批</span>
              </div>
              <div className="mb-3 grid gap-3 md:grid-cols-3">
                <label className="text-sm">
                  <span className="mb-1 block font-medium text-slate-700">导入目录</span>
                  <select
                    value={importPaperGroup}
                    onChange={(event) => setImportPaperGroup(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  >
                    <option value="official-sample-analysis">官方样卷分析</option>
                    <option value="simulated-paper-draft">模拟卷草稿</option>
                    <option value="user-import">本地导入</option>
                  </select>
                </label>
                <label className="text-sm">
                  <span className="mb-1 block font-medium text-slate-700">模块</span>
                  <select
                    value={importModule}
                    onChange={(event) => setImportModule(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  >
                    {bankStats.modules.map((module) => (
                      <option key={module.id} value={module.id}>
                        {module.zh}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="text-sm">
                  <span className="mb-1 block font-medium text-slate-700">来源标题</span>
                  <input
                    value={sourceTitle}
                    onChange={(event) => setSourceTitle(event.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2"
                  />
                </label>
              </div>
              <textarea
                value={rawImportText}
                onChange={(event) => setRawImportText(event.target.value)}
                rows={6}
                placeholder="把官方开放样题摘录、你自己的模拟题草稿，或你已有权限使用的材料粘贴到这里。系统会按空行/题号拆分，并给出模块、格、题型的初步标签。"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                onClick={handleImport}
                disabled={!rawImportText.trim()}
                className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                导入并分类到本机
              </button>
              {imports[0] && (
                <p className="mt-3 text-sm text-slate-600">
                  最近导入：{imports[0].sourceTitle} · {imports[0].paperGroup} ·
                  {imports[0].questionCount} 个文本块
                </p>
              )}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {visiblePapers.map((paper) => (
                <div key={paper.id} className="rounded-lg border border-slate-200 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold">{paper.title}</h3>
                    <span className="text-xs text-slate-500">{paper.modules.length} 模块</span>
                  </div>
                  <p className="mb-3 text-sm text-slate-600">{paper.note}</p>
                  <div className="flex flex-wrap gap-2">
                    {paper.modules.map((module) => (
                      <span
                        key={module.id}
                        className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                      >
                        {module.zh}
                      </span>
                    ))}
                  </div>
                  {paper.type === "simulated" && (
                    <MockPaperAction paper={paper} onStartMockExam={onStartMockExam} />
                  )}
                </div>
              ))}
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}

function MockPaperAction({ paper, onStartMockExam }) {
  const latest = getLatestExamResult(paper.id);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
      <button
        onClick={() => onStartMockExam?.(paper.id)}
        className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white"
      >
        开始整套模拟
      </button>
      <span className="text-xs text-slate-500">
        {latest ? `最近 ${latest.totalScore}/100` : "尚未完成"}
      </span>
    </div>
  );
}
