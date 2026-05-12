const STORAGE_KEY = "russian-c1-paper-imports";

const CASE_HINTS = [
  ["genitive", ["нет", "не было", "не будет", "без", "для", "после", "из-за"]],
  ["dative", ["к ", "по ", "согласно", "благодаря", "вопреки", "помог"]],
  ["accusative", ["вижу", "прочитал", "пригласил", "в парк", "на лекцию"]],
  ["instrumental", ["с ", "между", "перед", "интересоваться", "становиться"]],
  ["prepositional", ["о ", "об ", "в статье", "на конференции", "говорили"]],
  ["nominative", ["кто", "что", "является", "это"]],
];

function safeParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function loadPaperImports() {
  if (typeof localStorage === "undefined") return [];
  const imports = safeParse(localStorage.getItem(STORAGE_KEY), []);
  return Array.isArray(imports) ? imports.filter(Boolean) : [];
}

export function savePaperImport(record) {
  if (typeof localStorage === "undefined") return [];
  const imports = loadPaperImports();
  const next = [record, ...imports].slice(0, 50);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function classifyImportedText({ paperGroup, module, sourceTitle, rawText }) {
  const chunks = rawText
    .split(/\n\s*\n|(?=^\s*\d+[.)])/gm)
    .map((item) => item.trim())
    .filter((item) => item.length > 12);

  return chunks.map((text, index) => {
    const lower = text.toLowerCase();
    const caseHit = CASE_HINTS.find(([, hints]) =>
      hints.some((hint) => lower.includes(hint))
    );

    return {
      id: `import-${Date.now()}-${index + 1}`,
      paperGroup,
      module,
      sourceTitle,
      originalOrder: index + 1,
      rawText: text,
      caseId: caseHit?.[0] || null,
      tags: [
        module,
        caseHit?.[0] || "needs-manual-review",
        text.includes("___") || text.includes("...") ? "blank-fill" : "raw",
      ],
      status: "classified-draft",
    };
  });
}
