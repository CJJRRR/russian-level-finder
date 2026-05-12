/**
 * Export/import all app localStorage keys (russian-c1-*) as a JSON backup.
 * Entirely client-side. No cloud, no analytics, no external calls.
 */
const BACKUP_VERSION = 1;
const KEY_PREFIX = "russian-c1-";

function isAvailable() {
  try {
    if (typeof localStorage === "undefined") return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Export all app localStorage keys to a JSON-serializable object.
 */
export function exportAllData() {
  if (!isAvailable()) return null;
  const data = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(KEY_PREFIX)) {
      try {
        data[key] = JSON.parse(localStorage.getItem(key));
      } catch {
        data[key] = localStorage.getItem(key); // store raw string if not JSON
      }
    }
  }
  return {
    _backupVersion: BACKUP_VERSION,
    _app: "russian-level-finder",
    _exportedAt: new Date().toISOString(),
    _keyCount: Object.keys(data).length,
    data,
  };
}

/**
 * Trigger a file download of the exported data.
 */
export function downloadBackup() {
  const payload = exportAllData();
  if (!payload) return false;
  const json = JSON.stringify(payload, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `russian-c1-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return true;
}

/**
 * Validate imported backup structure. Returns { valid, errors }.
 */
export function validateBackup(parsed) {
  const errors = [];
  if (!parsed || typeof parsed !== "object") {
    return { valid: false, errors: ["文件内容不是有效的 JSON 对象"] };
  }
  if (parsed._app !== "russian-level-finder") {
    errors.push("文件来源不匹配（期望 russian-level-finder）");
  }
  if (!parsed.data || typeof parsed.data !== "object") {
    errors.push("缺少 data 字段或格式错误");
  }
  if (parsed._backupVersion && parsed._backupVersion > BACKUP_VERSION) {
    errors.push(`备份版本 (${parsed._backupVersion}) 高于当前支持版本 (${BACKUP_VERSION})`);
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Import/restore data from a parsed backup object.
 * Overwrites all existing russian-c1- keys.
 * Returns { success, keyCount, errors }.
 */
export function importBackup(parsed) {
  const validation = validateBackup(parsed);
  if (!validation.valid) {
    return { success: false, keyCount: 0, errors: validation.errors };
  }
  if (!isAvailable()) {
    return { success: false, keyCount: 0, errors: ["浏览器不支持 localStorage"] };
  }

  // Clear existing keys
  const toRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(KEY_PREFIX)) {
      toRemove.push(key);
    }
  }
  toRemove.forEach((k) => localStorage.removeItem(k));

  // Write imported keys
  let count = 0;
  for (const [key, value] of Object.entries(parsed.data)) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      count++;
    } catch {
      // Storage full — skip this key
    }
  }

  return { success: true, keyCount: count, errors: [] };
}

/**
 * Read a File object (from <input type="file">) and return parsed JSON.
 * Returns { parsed, error }.
 */
export function readBackupFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        resolve({ parsed, error: null });
      } catch {
        resolve({ parsed: null, error: "文件不是有效的 JSON 格式" });
      }
    };
    reader.onerror = () => resolve({ parsed: null, error: "文件读取失败" });
    reader.readAsText(file);
  });
}
