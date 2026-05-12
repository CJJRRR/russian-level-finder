import { useMemo, useState } from "react";
import { bankStats } from "../data/questionBank";
import { getWeakPointStats, getWrongAnswerList } from "../utils/wrongAnswers";
import { resetAllStats } from "../utils/storage";
import DataManager from "./DataManager";

const caseNames = {
  nominative: "一格",
  genitive: "二格",
  dative: "三格",
  accusative: "四格",
  instrumental: "五格",
  prepositional: "六格",
};

export default function HomePage({ onStart, onTraining }) {
  const [statsVersion, setStatsVersion] = useState(0);

  const weakPoints = useMemo(() => getWeakPointStats(), [statsVersion]);
  const wrongCount = useMemo(() => getWrongAnswerList().length, [statsVersion]);
  const totalAttempts = useMemo(() => {
    return weakPoints.byCase.reduce((sum, c) => sum + c.total, 0);
  }, [weakPoints]);

  const topWeakCases = weakPoints.byCase.filter((c) => c.total >= 5).slice(0, 3);
  const topWeakTopics = weakPoints.byTopic.filter((t) => t.total >= 5).slice(0, 3);

  const handleResetStats = () => {
    if (!window.confirm("确定要清除所有学习统计数据吗？此操作不可撤销。")) return;
    resetAllStats();
    setStatsVersion((v) => v + 1);
  };

  const trainingEntrances = [
    {
      label: "Case Bank",
      labelRu: "六格专项",
      count: "600 вопросов",
      onClick: () => onTraining({ bank: "cases" }),
    },
    {
      label: "Grammar",
      labelRu: "综合语法",
      count: "200 вопросов",
      onClick: () => onTraining({ bank: "grammar" }),
    },
    {
      label: "Past Papers",
      labelRu: "样卷与模拟",
      count: `${bankStats.officialSampleTotal}+${bankStats.simulatedPaperTotal} 套`,
      onClick: () => onTraining({ bank: "all", focus: "papers" }),
    },
    {
      label: "Level Test",
      labelRu: "水平测试",
      count: "保留原流程",
      onClick: onStart,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-6">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white tracking-tight">
              Russian C1 Training Bank
            </h1>
          </div>
          <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
            对外俄语三级 / TRKI-3 备考题库、语法格专项训练与原卷归档中心。
          </p>
        </div>

        {/* Stats overview */}
        <div className="grid gap-4 md:grid-cols-3 mb-8">
          {[
            { label: "语法格专项", value: bankStats.caseTotal, text: "六个格，每格 100 道" },
            { label: "其他语法", value: bankStats.otherGrammarTotal, text: "体/运动/分词/复句等" },
            { label: "样卷/模拟", value: `${bankStats.officialSampleTotal}+${bankStats.simulatedPaperTotal}`, text: `${bankStats.paperSlots} 个模块位` },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className="mt-2 text-3xl font-bold text-slate-950">{item.value}</p>
              <p className="mt-2 text-sm text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>

        {/* Learning progress summary */}
        {totalAttempts > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">学习进度</h2>
              <button
                onClick={handleResetStats}
                className="text-xs text-gray-400 hover:text-red-500 transition-colors"
              >
                重置统计数据
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-slate-900">{totalAttempts}</p>
                <p className="text-xs text-slate-500">总答题数</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{wrongCount}</p>
                <p className="text-xs text-slate-500">错题数</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {totalAttempts > 0 ? Math.round(((totalAttempts - wrongCount) / totalAttempts) * 100) : 0}%
                </p>
                <p className="text-xs text-slate-500">总正确率</p>
              </div>
            </div>

            {/* Weak cases */}
            {topWeakCases.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-medium text-slate-700 mb-2">薄弱格：</p>
                <div className="flex flex-wrap gap-2">
                  {topWeakCases.map((c) => (
                    <button
                      key={c.caseId}
                      onClick={() => onTraining({ bank: "cases" })}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                        c.accuracy < 0.6
                          ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                          : "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                      }`}
                    >
                      <span className="font-semibold">{caseNames[c.caseId] || c.caseId}</span>
                      <span className="text-xs opacity-75">{Math.round(c.accuracy * 100)}% · {c.total}题</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Weak topics */}
            {topWeakTopics.length > 0 && (
              <div>
                <p className="text-sm font-medium text-slate-700 mb-2">薄弱知识点：</p>
                <div className="flex flex-wrap gap-2">
                  {topWeakTopics.map((t) => (
                    <button
                      key={t.topic}
                      onClick={() => onTraining({ bank: "grammar" })}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                        t.accuracy < 0.6
                          ? "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                          : "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                      }`}
                    >
                      <span className="font-semibold">{t.topic}</span>
                      <span className="text-xs opacity-75">{Math.round(t.accuracy * 100)}% · {t.total}题</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Training entrances */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 text-center">
            选择训练入口
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trainingEntrances.map((section) => (
              <button
                key={section.label}
                onClick={section.onClick}
                className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-transparent hover:border-blue-300 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
              >
                <div className="font-semibold text-gray-900 dark:text-white text-sm">
                  {section.label}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {section.count}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Core features */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4 text-center">
            当前版本已经完成的核心结构
          </h3>
          <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
            {[
              "六个俄语格：一格到六格，每格 100 道原创/模拟选择题",
              "其他语法 200 道：体、运动动词、分词、副动词、复句、前置词等",
              "统一题库字段：模块、来源、难度、标签、解释",
              "官方公开样卷索引 + 5 套原创模拟卷目录",
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="text-green-500 mt-0.5 flex-shrink-0">●</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Data management */}
        <div className="mb-8">
          <DataManager onStatsReset={() => setStatsVersion((v) => v + 1)} />
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap justify-center gap-3">
          <button
            onClick={onTraining}
            className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors text-lg cursor-pointer"
          >
            进入题库训练
            <span>→</span>
          </button>
          <p className="text-sm text-gray-400 dark:text-gray-500 mb-4">
            也可以继续使用原来的水平测试流程
          </p>
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 px-8 py-4 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg shadow-sm transition-colors text-lg cursor-pointer"
          >
            Начать тест
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
