export function calculateGrammarScore(answers, questions) {
  let score = 0;
  const details = [];
  const safeAnswers = answers || [];
  (questions || []).forEach((q, i) => {
    const correct = safeAnswers[i] === q.correctAnswer;
    if (correct) score++;
    details.push({
      questionId: q.id,
      skillTag: q.skillTag,
      level: q.level,
      correct,
    });
  });
  return { score, maxScore: questions?.length || 30, details };
}

export function calculateVocabularyScore(answers, questions) {
  let score = 0;
  const details = [];
  const safeAnswers = answers || [];
  (questions || []).forEach((q, i) => {
    const correct = safeAnswers[i] === q.correctAnswer;
    if (correct) score++;
    details.push({
      questionId: q.id,
      skillTag: q.skillTag,
      level: q.level,
      correct,
    });
  });
  return { score, maxScore: questions?.length || 30, details };
}

export function calculateReadingScore(answers, texts) {
  let score = 0;
  const details = [];
  let qIndex = 0;
  const safeAnswers = answers || [];
  (texts || []).forEach((text) => {
    (text.questions || []).forEach((q) => {
      const correct = safeAnswers[qIndex] === q.correctAnswer;
      if (correct) score++;
      details.push({
        questionId: q.id,
        skillTag: q.skillTag,
        level: q.level,
        correct,
      });
      qIndex++;
    });
  });
  return { score, maxScore: qIndex || 15, details };
}

export function calculateWritingScore(writingTexts, checklistResults) {
  let score = 0;
  const safeTexts = writingTexts || [];
  const safeChecklist = checklistResults || [];

  // Task 1: word count
  const words1 = safeTexts[0]
    ? safeTexts[0]
        .trim()
        .split(/\s+/)
        .filter((w) => w.length > 0).length
    : 0;
  if (words1 >= 80) score += 5;

  // Task 2: word count
  const words2 = safeTexts[1]
    ? safeTexts[1]
        .trim()
        .split(/\s+/)
        .filter((w) => w.length > 0).length
    : 0;
  if (words2 >= 150) score += 7;

  // Checklist: each checked item +1, max = checklist length (capped at actual count)
  const checklistCount = safeChecklist.filter(Boolean).length;
  score += Math.min(checklistCount, safeChecklist.length || 5);

  return {
    score: Math.min(score, 20),
    maxScore: 20,
    words1,
    words2,
    checklistCount,
  };
}

export function determineLevel(totalScore) {
  if (totalScore >= 91) return "B2+";
  if (totalScore >= 85) return "B2";
  if (totalScore >= 76) return "B2-";
  if (totalScore >= 66) return "B1+";
  if (totalScore >= 51) return "B1";
  if (totalScore >= 36) return "A2+";
  return "A2";
}

export function getSkillTagAnalysis(grammarDetails, vocabDetails, readingDetails) {
  const allDetails = [...(grammarDetails || []), ...(vocabDetails || []), ...(readingDetails || [])];
  const tagMap = {};

  allDetails.forEach((d) => {
    if (!tagMap[d.skillTag]) {
      tagMap[d.skillTag] = { total: 0, correct: 0 };
    }
    tagMap[d.skillTag].total++;
    if (d.correct) tagMap[d.skillTag].correct++;
  });

  const tags = Object.entries(tagMap)
    .map(([tag, data]) => ({
      tag,
      accuracy: data.correct / data.total,
      correct: data.correct,
      total: data.total,
    }))
    .sort((a, b) => a.accuracy - b.accuracy);

  return tags;
}

export function getRecommendations(level, weakTags) {
  const recommendations = {
    level,
    studyPlan: [],
    focusAreas: [],
  };

  if (level === "A2" || level === "A2+") {
    recommendations.studyPlan = [
      "每天 30 分钟基础语法练习：六格变化、动词变位",
      "每天 20 分钟短阅读：儿童故事、简单对话",
      "每天记忆 10-15 个 A2 基础词汇",
      "每周听 3 次简单俄语音频（慢速新闻、课文录音）",
    ];
    recommendations.focusAreas = [
      "名词六格基本变化规则",
      "动词现在时/过去时变位",
      "常用前置词搭配",
      "日常生活核心词汇（500-1000 词）",
    ];
  } else if (level === "B1") {
    recommendations.studyPlan = [
      "每天 20 分钟语法：完成体/未完成体、运动动词",
      "每天 20 分钟词汇扩展：近义词、动词搭配",
      "每天 20 分钟阅读：新闻简讯、生活文章",
      "每周写 2 篇 80-100 词短文",
    ];
    recommendations.focusAreas = [
      "动词体的区分和使用",
      "运动动词（идти/ходить/ехать/ездить）",
      "前置词搭配扩展",
      "常用连接词和复杂句",
    ];
  } else if (level === "B1+") {
    recommendations.studyPlan = [
      "开始 B2 级别阅读训练",
      "每天 20 分钟抽象词汇学习",
      "每天 15 分钟复杂句分析",
      "每周写 3 篇 120-150 词短文",
    ];
    recommendations.focusAreas = [
      "抽象词汇和学术词汇",
      "复杂句结构和连接词",
      "分词和副动词基础",
      "观点表达和论证",
    ];
  } else if (level === "B2-" || level === "B2") {
    recommendations.studyPlan = [
      "每天阅读一篇俄语新闻或评论文章",
      "每天 15 分钟词汇：学术/社会话题",
      "每周写 2-3 篇 180-220 词观点文",
      "每周分析一篇俄语长文的论证结构",
    ];
    recommendations.focusAreas = [
      "长篇阅读理解和推理",
      "抽象论证和观点表达",
      "语法准确率提升",
      "写作逻辑和结构",
    ];
  } else if (level === "B2+") {
    recommendations.studyPlan = [
      "开始 ТРКИ-3 / TORFL-III 级别材料",
      "每天阅读俄语评论/社论",
      "每周写 2 篇 200+ 词论证文",
      "每周听 2 次俄语播客/新闻节目",
    ];
    recommendations.focusAreas = [
      "学术词汇和文化话题",
      "复杂论证写作",
      "修辞手法和文体分析",
      "口语流利度和精确度",
    ];
  }

  // Add weak tag specific recommendations
  if (weakTags && weakTags.length > 0) {
    const tagNames = {
      cases: "名词格变化",
      prepositions: "前置词搭配",
      "verb-tense": "动词时态",
      aspect: "动词体",
      "motion-verbs": "运动动词",
      conjunctions: "连接词和复杂句",
      "short-adjectives": "形容词短尾",
      comparative: "比较级",
      infinitive: "不定式用法",
      quantifiers: "数量词",
      "verb-basics": "动词基础",
      subjunctive: "虚拟语气",
      participles: "分词",
      gerunds: "副动词",
      "passive-voice": "被动语态",
      "complex-sentences": "复杂句",
      "common-words": "常用词汇",
      synonyms: "近义词辨析",
      antonyms: "反义词",
      "verb-collocations": "动词搭配",
      idioms: "习语和固定表达",
      "abstract-words": "抽象词汇",
      prefixes: "前缀动词",
      "topic-vocabulary": "话题词汇",
      "academic-vocab": "学术词汇",
      "word-groups": "词汇分类",
      "reading-detail": "阅读细节理解",
      "reading-inference": "阅读推理",
      "reading-main-idea": "主旨大意",
      "reading-analysis": "阅读分析",
    };
    recommendations.weakPoints = weakTags.slice(0, 5).map((t) => ({
      tag: t.tag,
      name: tagNames[t.tag] || t.tag,
      accuracy: t.accuracy,
    }));
  }

  return recommendations;
}
