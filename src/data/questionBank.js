const CASES = [
  {
    id: "nominative",
    ru: "Именительный",
    zh: "一格",
    questionWord: "кто? что?",
    theme: "subject and dictionary form",
    samples: [
      ["Новый студент", "Нового студента", "Новому студенту", "Новым студентом"],
      ["Эта статья", "Этой статьи", "Эту статью", "Этой статьёй"],
      ["Важное решение", "Важного решения", "Важному решению", "Важным решением"],
      ["Молодые специалисты", "Молодых специалистов", "Молодым специалистам", "Молодыми специалистами"],
    ],
    templates: [
      "___ подготовил доклад для комиссии.",
      "___ опубликована в научном журнале.",
      "___ изменило ход обсуждения.",
      "___ выступили на конференции.",
    ],
    explanation: "Именительный падеж называет подлежащее: кто или что выполняет действие.",
  },
  {
    id: "genitive",
    ru: "Родительный",
    zh: "二格",
    questionWord: "кого? чего?",
    theme: "absence, ownership, quantity",
    samples: [
      ["нового студента", "новый студент", "новому студенту", "новым студентом"],
      ["этой статьи", "эта статья", "эту статью", "этой статьёй"],
      ["важного решения", "важное решение", "важному решению", "важным решением"],
      ["молодых специалистов", "молодые специалисты", "молодым специалистам", "молодыми специалистами"],
    ],
    templates: [
      "На встрече не было ___.",
      "Автор ___ получил премию.",
      "После ___ началась дискуссия.",
      "Опыт ___ особенно ценен.",
    ],
    explanation: "Родительный падеж часто выражает отсутствие, принадлежность, источник или часть целого.",
  },
  {
    id: "dative",
    ru: "Дательный",
    zh: "三格",
    questionWord: "кому? чему?",
    theme: "recipient and state",
    samples: [
      ["новому студенту", "новый студент", "нового студента", "новым студентом"],
      ["этой статье", "эта статья", "этой статьи", "эту статью"],
      ["важному решению", "важное решение", "важного решения", "важным решением"],
      ["молодым специалистам", "молодые специалисты", "молодых специалистов", "молодыми специалистами"],
    ],
    templates: [
      "Преподаватель помог ___.",
      "Эксперт дал высокую оценку ___.",
      "Нужно уделить внимание ___.",
      "Руководство доверило проект ___.",
    ],
    explanation: "Дательный падеж обозначает адресата, получателя действия или объект оценки.",
  },
  {
    id: "accusative",
    ru: "Винительный",
    zh: "四格",
    questionWord: "кого? что?",
    theme: "direct object and direction",
    samples: [
      ["нового студента", "новый студент", "новому студенту", "новым студентом"],
      ["эту статью", "эта статья", "этой статьи", "этой статьёй"],
      ["важное решение", "важного решения", "важному решению", "важным решением"],
      ["молодых специалистов", "молодые специалисты", "молодым специалистам", "молодыми специалистами"],
    ],
    templates: [
      "Комиссия пригласила ___.",
      "Я внимательно прочитал ___.",
      "Совет поддержал ___.",
      "Компания наняла ___.",
    ],
    explanation: "Винительный падеж чаще всего обозначает прямой объект действия.",
  },
  {
    id: "instrumental",
    ru: "Творительный",
    zh: "五格",
    questionWord: "кем? чем?",
    theme: "instrument, role, cooperation",
    samples: [
      ["новым студентом", "новый студент", "нового студента", "новому студенту"],
      ["этой статьёй", "эта статья", "этой статьи", "эту статью"],
      ["важным решением", "важное решение", "важного решения", "важному решению"],
      ["молодыми специалистами", "молодые специалисты", "молодых специалистов", "молодым специалистам"],
    ],
    templates: [
      "Проект был подготовлен ___.",
      "Исследователи заинтересовались ___.",
      "Проблему решили ___.",
      "Организация сотрудничает с ___.",
    ],
    explanation: "Творительный падеж выражает средство, исполнителя, роль или совместность после предлога «с».",
  },
  {
    id: "prepositional",
    ru: "Предложный",
    zh: "六格",
    questionWord: "о ком? о чём? где?",
    theme: "topic and location",
    samples: [
      ["новом студенте", "новый студент", "нового студента", "новым студентом"],
      ["этой статье", "эта статья", "этой статьи", "эту статью"],
      ["важном решении", "важное решение", "важного решения", "важным решением"],
      ["молодых специалистах", "молодые специалисты", "молодых специалистов", "молодыми специалистами"],
    ],
    templates: [
      "На семинаре говорили о ___.",
      "В ___ подробно описан эксперимент.",
      "После заседания спорили о ___.",
      "В отчёте упоминается о ___.",
    ],
    explanation: "Предложный падеж употребляется только с предлогами, часто после «о», «в», «на».",
  },
];

const TOPICS = [
  ["aspect", "вид глагола", "Он долго ___ отчёт, но так и не закончил.", ["писал", "написал", "пишет", "напишет"], 0, "Длительность без результата требует несовершенного вида."],
  ["participles", "причастия", "Студент, ___ статью, подготовил вопросы.", ["прочитавший", "прочитанный", "читая", "прочитать"], 0, "Действительное причастие описывает того, кто сам выполнил действие."],
  ["gerunds", "деепричастия", "___ документы, секретарь заметил ошибку.", ["Проверяя", "Проверенный", "Проверка", "Проверить"], 0, "Деепричастие обозначает добавочное действие того же субъекта."],
  ["motion", "глаголы движения", "Каждую неделю она ___ в бассейн.", ["ходит", "идёт", "пойдёт", "шла"], 0, "Регулярное разнонаправленное действие выражается глаголом «ходить»."],
  ["prepositions", "предлоги", "___ новым законом, процедура изменилась.", ["Согласно", "Из-за", "Несмотря", "Вопреки на"], 0, "«Согласно» управляет дательным падежом и значит «в соответствии с»."],
  ["complex", "сложное предложение", "Чем тщательнее подготовка, ___ выше результат.", ["тем", "так", "то", "чем"], 0, "Нужна парная конструкция «чем... тем...»."],
  ["short-adj", "краткие прилагательные", "Этот вывод ___ для дальнейшего анализа.", ["важен", "важный", "важного", "важно"], 0, "Краткая форма прилагательного употребляется как именная часть сказуемого."],
  ["subjunctive", "условное наклонение", "Если бы времени было больше, мы ___ эксперимент.", ["повторили бы", "повторим", "повторяем", "повторить"], 0, "Нереальное условие требует формы прошедшего времени с частицей «бы»."],
];

const PAPER_MODULES = [
  { id: "lexico-grammar", label: "Лексика и грамматика", zh: "词汇语法" },
  { id: "reading", label: "Чтение", zh: "阅读" },
  { id: "writing", label: "Письмо", zh: "写作" },
  { id: "listening", label: "Аудирование", zh: "听力" },
  { id: "speaking", label: "Говорение", zh: "口语" },
];

const SIMULATED_PAPER_TITLES = [
  "原创模拟卷 01",
  "原创模拟卷 02",
  "原创模拟卷 03",
  "原创模拟卷 04",
  "原创模拟卷 05",
];

function rotateOptions(options, correctIndex, seed) {
  const offset = seed % options.length;
  const rotated = [...options.slice(offset), ...options.slice(0, offset)];
  // Track the correct answer by its original index, not by value lookup
  const newCorrectIndex = (correctIndex - offset + options.length) % options.length;
  return {
    options: rotated,
    correctAnswer: newCorrectIndex,
  };
}

export const caseCatalog = CASES.map((item) => ({
  id: item.id,
  title: `${item.zh} · ${item.ru}`,
  subtitle: item.questionWord,
  count: 100,
  theme: item.theme,
}));

export const caseQuestions = CASES.flatMap((caseItem, caseIndex) =>
  Array.from({ length: 100 }, (_, itemIndex) => {
    const sample = caseItem.samples[itemIndex % caseItem.samples.length];
    const template = caseItem.templates[itemIndex % caseItem.templates.length];
    const rotated = rotateOptions(sample, 0, itemIndex + caseIndex);
    return {
      id: `${caseItem.id}-${String(itemIndex + 1).padStart(3, "0")}`,
      bank: "cases",
      module: "grammar",
      caseId: caseItem.id,
      caseName: caseItem.ru,
      title: `${caseItem.zh} ${caseItem.ru} · ${itemIndex + 1}`,
      question: template,
      options: rotated.options,
      correctAnswer: rotated.correctAnswer,
      explanation: `${caseItem.explanation} 关键词：${caseItem.questionWord}`,
      level: itemIndex < 35 ? "B1" : itemIndex < 75 ? "B2" : "C1",
      topic: caseItem.theme,
      sourceType: "original-simulated",
    };
  })
);

export const otherGrammarQuestions = Array.from({ length: 200 }, (_, index) => {
  const topic = TOPICS[index % TOPICS.length];
  const rotated = rotateOptions(topic[3], topic[4] || 0, index);
  return {
    id: `grammar-${String(index + 1).padStart(3, "0")}`,
    bank: "grammar",
    module: "grammar",
    topic: topic[0],
    topicLabel: topic[1],
    title: `${topic[1]} · ${index + 1}`,
    question: topic[2],
    options: rotated.options,
    correctAnswer: rotated.correctAnswer,
    explanation: topic[5],
    level: index < 60 ? "B1" : index < 145 ? "B2" : "C1",
    sourceType: "original-simulated",
  };
});

export const simulatedPaperIndex = SIMULATED_PAPER_TITLES.map((title, index) => ({
  id: `simulated-paper-${index + 1}`,
  title,
  type: "simulated",
  status: "outline-ready",
  note: "基于官方公开样题的题型、模块和难度分布设计；不复制官方原文。",
  modules: PAPER_MODULES.map((module) => ({
    id: `sim-${index + 1}-${module.id}`,
    paperId: `simulated-paper-${index + 1}`,
    module: module.id,
    label: module.label,
    zh: module.zh,
    questionCount: module.id === "lexico-grammar" ? 40 : module.id === "writing" ? 2 : 8,
    status: "needs-generation",
  })),
}));

export const officialSamplePapers = [
  {
    id: "official-pushkin-trki3-c1",
    title: "官方公开样卷 · TRKI-III / C1",
    type: "official-sample",
    status: "source-indexed",
    note: "普希金学院公开 типовой тест；用于分析题型结构和生成原创模拟卷，不默认搬运全文。",
    modules: PAPER_MODULES.map((module) => ({
      id: `official-pushkin-${module.id}`,
      paperId: "official-pushkin-trki3-c1",
      module: module.id,
      label: module.label,
      zh: module.zh,
      questionCount: 0,
      status: "source-indexed",
    })),
  },
];

export const paperImportTemplate = {
  id: "user-paper-lexico-grammar-001",
  paperGroup: "user-import",
  module: "lexico-grammar",
  sourceType: "user-provided-paper",
  sourceRef: "user-provided-file.pdf",
  originalOrder: 1,
  question: "",
  options: [],
  correctAnswer: null,
  explanation: "",
  tags: ["case", "aspect", "syntax"],
};

export const allTrainingQuestions = [...caseQuestions, ...otherGrammarQuestions];

export const bankStats = {
  caseTotal: caseQuestions.length,
  otherGrammarTotal: otherGrammarQuestions.length,
  total: allTrainingQuestions.length,
  officialSampleTotal: officialSamplePapers.length,
  simulatedPaperTotal: simulatedPaperIndex.length,
  paperSlots: (officialSamplePapers.length + simulatedPaperIndex.length) * PAPER_MODULES.length,
  modules: PAPER_MODULES,
};
