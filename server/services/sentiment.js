const { pipeline } = require('@xenova/transformers');

let classifierPromise;

async function getClassifier() {
  if (!classifierPromise) {
    classifierPromise = pipeline('sentiment-analysis', 'cardiffnlp/twitter-roberta-base-sentiment-latest');
  }
  return classifierPromise;
}

async function analyzeTexts(texts) {
  const classifier = await getClassifier();
  const results = [];

  for (const text of texts) {
    const trimmed = typeof text === 'string' ? text.trim() : '';
    if (!trimmed) {
      results.push({ label: 'neutral', score: 0, text: trimmed });
      continue;
    }

    const output = await classifier(trimmed, { topk: 1 });
    const best = Array.isArray(output) ? output[0] : output;
    results.push({
      label: String(best.label || 'neutral').toLowerCase(),
      score: typeof best.score === 'number' ? best.score : 0,
      text: trimmed,
    });
  }

  return results;
}

module.exports = { analyzeTexts };