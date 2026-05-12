import { useState, useRef } from "react";
import {
  downloadBackup,
  readBackupFile,
  validateBackup,
  importBackup,
  exportAllData,
} from "../utils/dataBackup";
import { resetAllStats } from "../utils/storage";

export default function DataManager({ onStatsReset }) {
  const fileInputRef = useRef(null);
  const [importState, setImportState] = useState("idle"); // idle | confirm | done
  const [pendingBackup, setPendingBackup] = useState(null);
  const [importResult, setImportResult] = useState(null);
  const [exportMsg, setExportMsg] = useState("");

  const appData = exportAllData();
  const keyCount = appData?._keyCount || 0;

  const handleExport = () => {
    const ok = downloadBackup();
    setExportMsg(ok ? "备份文件已下载" : "导出失败");
    setTimeout(() => setExportMsg(""), 3000);
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { parsed, error } = await readBackupFile(file);
    if (error) {
      setImportResult({ success: false, errors: [error] });
      setImportState("done");
      return;
    }
    const validation = validateBackup(parsed);
    if (!validation.valid) {
      setImportResult({ success: false, errors: validation.errors });
      setImportState("done");
      return;
    }
    setPendingBackup(parsed);
    setImportState("confirm");
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleConfirmImport = () => {
    if (!pendingBackup) return;
    const result = importBackup(pendingBackup);
    setImportResult(result);
    setPendingBackup(null);
    setImportState("done");
    if (result.success) onStatsReset?.();
  };

  const handleReset = () => {
    if (!window.confirm("确定要清除所有本地学习数据吗？此操作不可撤销。")) return;
    resetAllStats();
    onStatsReset?.();
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
        数据管理
      </h3>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        你的学习数据（答题记录、错题、考试成绩）仅保存在本设备浏览器的
        localStorage 中，不会上传到任何服务器或云端。
      </p>

      <div className="grid gap-3 sm:grid-cols-3 mb-4">
        <div className="rounded-lg bg-slate-50 dark:bg-gray-700/50 p-3 text-center">
          <p className="text-xl font-bold text-slate-900 dark:text-white">{keyCount}</p>
          <p className="text-xs text-slate-500">本地数据条目</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-gray-700/50 p-3 text-center">
          <p className="text-xl font-bold text-slate-900 dark:text-white">仅本机</p>
          <p className="text-xs text-slate-500">数据存储位置</p>
        </div>
        <div className="rounded-lg bg-slate-50 dark:bg-gray-700/50 p-3 text-center">
          <p className="text-xl font-bold text-slate-900 dark:text-white">0</p>
          <p className="text-xs text-slate-500">外部数据传输</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={handleExport}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          导出备份
        </button>
        {exportMsg && (
          <span className="self-center text-sm text-green-600">{exportMsg}</span>
        )}

        <label className="rounded-lg border border-slate-300 dark:border-gray-600 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700 cursor-pointer">
          导入备份
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>

        <button
          onClick={handleReset}
          className="rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
        >
          清除所有数据
        </button>
      </div>

      {/* Import confirmation */}
      {importState === "confirm" && pendingBackup && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900 mb-2">确认导入</p>
          <p className="text-sm text-amber-800 mb-3">
            即将导入 {pendingBackup._keyCount || "?"} 条数据（导出于{" "}
            {pendingBackup._exportedAt?.slice(0, 10) || "未知"}）。
            <br />
            <strong>这将覆盖当前所有本地学习数据。</strong>确定继续吗？
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleConfirmImport}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              确认导入
            </button>
            <button
              onClick={() => { setImportState("idle"); setPendingBackup(null); }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
            >
              取消
            </button>
          </div>
        </div>
      )}

      {/* Import result */}
      {importState === "done" && importResult && (
        <div className={`mt-4 rounded-lg p-4 ${importResult.success ? "border border-green-300 bg-green-50" : "border border-red-300 bg-red-50"}`}>
          <p className={`font-semibold mb-1 ${importResult.success ? "text-green-900" : "text-red-900"}`}>
            {importResult.success ? "导入成功" : "导入失败"}
          </p>
          {importResult.success ? (
            <p className="text-sm text-green-800">
              已导入 {importResult.keyCount} 条数据。
            </p>
          ) : (
            <ul className="text-sm text-red-800 list-disc list-inside">
              {importResult.errors.map((err, i) => (
                <li key={i}>{err}</li>
              ))}
            </ul>
          )}
          <button
            onClick={() => { setImportState("idle"); setImportResult(null); }}
            className="mt-2 text-sm text-slate-500 hover:text-slate-700"
          >
            关闭
          </button>
        </div>
      )}

      <p className="mt-4 text-xs text-gray-400">
        提示：更换浏览器或清除浏览器数据会丢失学习记录。建议定期导出备份。
      </p>
    </div>
  );
}
