import { useState, useEffect, useCallback } from "react";
import HomePage from "./components/HomePage";
import GrammarSection from "./components/GrammarSection";
import VocabularySection from "./components/VocabularySection";
import ReadingSection from "./components/ReadingSection";
import WritingSection from "./components/WritingSection";
import ResultsPage from "./components/ResultsPage";
import ProgressBar from "./components/ProgressBar";
import TrainingBank from "./components/TrainingBank";
import MockExam from "./components/MockExam";
import WrongAnswerReview from "./components/WrongAnswerReview";
import { migrateStorage } from "./utils/storage";
import { saveTestProgress, loadTestProgress, clearTestProgress } from "./utils/testProgress";

const SECTIONS = [
  { key: "home", label: "Начало" },
  { key: "grammar", label: "Grammar" },
  { key: "vocabulary", label: "Vocabulary" },
  { key: "reading", label: "Reading" },
  { key: "writing", label: "Writing" },
  { key: "results", label: "Результат" },
];

const EMPTY_RESULTS = {
  grammarAnswers: null,
  vocabAnswers: null,
  readingAnswers: null,
  writingTexts: null,
  checklistResults: null,
};

export default function App() {
  // Run migration once
  useEffect(() => { migrateStorage(); }, []);

  // Check for saved progress on mount — always start on home, show resume banner
  const saved = typeof window !== "undefined" ? loadTestProgress() : null;
  const [page, setPage] = useState("home");
  const [results, setResults] = useState({ ...EMPTY_RESULTS });
  const [savedProgress, setSavedProgress] = useState(saved || null);
  const [trainingPreset, setTrainingPreset] = useState({
    bank: "cases",
    focus: "questions",
  });
  const [activeMockPaperId, setActiveMockPaperId] = useState(null);

  // Persist test progress whenever page or results change (during active test)
  useEffect(() => {
    const testPages = ["grammar", "vocabulary", "reading", "writing"];
    if (testPages.includes(page)) {
      saveTestProgress({ page, results });
    }
  }, [page, results]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const testSections = SECTIONS.slice(1, -1);
  const sectionIndex = testSections.findIndex((s) => s.key === page);

  const handleStart = useCallback(() => setPage("grammar"), []);
  const handleTraining = useCallback((preset = {}) => {
    setTrainingPreset({
      bank: preset.bank || "cases",
      focus: preset.focus || "questions",
    });
    setPage("training");
  }, []);
  const handleMockExam = useCallback((paperId) => {
    setActiveMockPaperId(paperId);
    setPage("mockExam");
  }, []);

  const handleGrammarComplete = useCallback((answers) => {
    setResults((prev) => ({ ...prev, grammarAnswers: answers }));
    setPage("vocabulary");
  }, []);

  const handleVocabComplete = useCallback((answers) => {
    setResults((prev) => ({ ...prev, vocabAnswers: answers }));
    setPage("reading");
  }, []);

  const handleReadingComplete = useCallback((answers) => {
    setResults((prev) => ({ ...prev, readingAnswers: answers }));
    setPage("writing");
  }, []);

  const handleWritingComplete = useCallback((texts, checklist) => {
    setResults((prev) => ({
      ...prev,
      writingTexts: texts,
      checklistResults: checklist,
    }));
    clearTestProgress();
    setPage("results");
  }, []);

  const handleRestart = useCallback((skipConfirm = false) => {
    const hasProgress =
      results.grammarAnswers ||
      results.vocabAnswers ||
      results.readingAnswers ||
      results.writingTexts;
    if (!skipConfirm && hasProgress) {
      if (!window.confirm("确定要返回首页吗？当前测试进度将丢失。")) return;
    }
    setResults({ ...EMPTY_RESULTS });
    clearTestProgress();
    setPage("home");
  }, [results]);

  const handleResumeTest = useCallback(() => {
    if (savedProgress) {
      setResults(savedProgress.results || { ...EMPTY_RESULTS });
      setPage(savedProgress.page);
      setSavedProgress(null);
    }
  }, [savedProgress]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Resume banner */}
      {page === "home" && savedProgress && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-blue-200 dark:border-blue-800 px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              检测到未完成的测试进度（{SECTIONS.find(s => s.key === savedProgress.page)?.label || savedProgress.page}），是否继续？
            </p>
            <div className="flex gap-2">
              <button
                onClick={handleResumeTest}
                className="px-4 py-1.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                继续测试
              </button>
              <button
                onClick={() => { clearTestProgress(); setSavedProgress(null); }}
                className="px-4 py-1.5 text-sm font-medium bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                放弃
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test progress bar (only during active test) */}
      {!["home", "results", "training", "mockExam", "wrongReview"].includes(page) && (
        <div className="sticky top-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 px-4 py-3">
          <div className="max-w-3xl mx-auto space-y-3">
            <button
              onClick={handleRestart}
              className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              返回首页
            </button>
            <ProgressBar
              current={sectionIndex}
              total={testSections.length}
              sections={testSections}
            />
          </div>
        </div>
      )}

      {page === "home" && (
        <HomePage onStart={handleStart} onTraining={handleTraining} />
      )}
      {page === "training" && (
        <TrainingBank
          initialBank={trainingPreset.bank}
          initialFocus={trainingPreset.focus}
          onStartMockExam={handleMockExam}
          onBack={() => setPage("home")}
          onOpenWrongReview={() => setPage("wrongReview")}
        />
      )}
      {page === "mockExam" && (
        <MockExam paperId={activeMockPaperId} onBack={() => setPage("training")} />
      )}
      {page === "wrongReview" && (
        <WrongAnswerReview onBack={() => setPage("training")} />
      )}
      {page === "grammar" && (
        <GrammarSection onComplete={handleGrammarComplete} />
      )}
      {page === "vocabulary" && (
        <VocabularySection onComplete={handleVocabComplete} />
      )}
      {page === "reading" && (
        <ReadingSection onComplete={handleReadingComplete} />
      )}
      {page === "writing" && (
        <WritingSection onComplete={handleWritingComplete} />
      )}
      {page === "results" && (
        <ResultsPage results={results} onRestart={handleRestart} />
      )}
    </div>
  );
}
