import { Wallet, TrendingDown, PiggyBank, Target } from "lucide-react";

/* ----------------------------- Data model ----------------------------- */

export const GROUPS = {
  income: { label: "Income", type: "income", categories: ["Salary", "Freelance", "Other Income"] },
  fixed: { label: "Fixed Expenses", type: "expense", categories: ["Bills", "Debt", "Subscriptions", "Health", "Insurance"] },
  living: { label: "Living Expenses", type: "expense", categories: ["Food", "Fun", "Clothes", "Personal", "Gas", "Misc"] },
  savingsLong: { label: "Long-Term Savings (10+ yrs)", type: "savings", categories: ["Retirement", "Future Home", "Investments"] },
  savingsMid: { label: "Mid-Term Savings (3-5 yrs)", type: "savings", categories: ["Vacation", "Big Purchases"] },
  savingsShort: { label: "Short-Term Savings (1-2 yrs)", type: "savings", categories: ["Emergency Fund", "Wedding", "Short Trips"] },
  sinking: { label: "Sinking Funds", type: "sinking", categories: ["Car Maintenance", "Gifts/Holidays", "Pet Fund", "Date/Dining Fund"] },
};

export const CATEGORY_INDEX = {};
Object.entries(GROUPS).forEach(([key, g]) => {
  g.categories.forEach((c) => { CATEGORY_INDEX[c] = { group: key, type: g.type }; });
});
export const ALL_CATEGORIES = Object.keys(CATEGORY_INDEX);

export const TYPE_META = {
  income: { label: "Income", color: "var(--brass)", icon: Wallet },
  expense: { label: "Expense", color: "var(--copper)", icon: TrendingDown },
  savings: { label: "Savings", color: "var(--teal)", icon: PiggyBank },
  sinking: { label: "Sinking Fund", color: "var(--brass-dim)", icon: Target },
};

export const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);
export const monthKey = (dateStr) => dateStr.slice(0, 7);
export const fmt = (n) => "KSh " + Math.round(n).toLocaleString("en-US");
export const fmtShort = (n) => {
  const abs = Math.abs(n);
  if (abs >= 1000000) return (n / 1000000).toFixed(1) + "M";
  if (abs >= 1000) return (n / 1000).toFixed(1) + "k";
  return Math.round(n).toString();
};
export const todayStr = () => new Date().toISOString().slice(0, 10);
export const monthLabel = (mk) => {
  const [y, m] = mk.split("-");
  return new Date(Number(y), Number(m) - 1, 1).toLocaleString("en-US", { month: "short", year: "2-digit" });
};

const STOPWORDS = new Set(["the", "a", "an", "for", "to", "of", "at", "in", "on", "and", "with", "from", "my", "this", "that", "is", "was"]);
export const tokenize = (text) =>
  (text || "").toLowerCase().match(/[a-z]+/g)?.filter((w) => w.length > 1 && !STOPWORDS.has(w)) || [];

/* --------------------------- Naive-Bayes brain -------------------------- */
// Learns which category a description belongs to, purely from the user's own past entries.

export function emptyClassifier() {
  return { docs: {}, vocab: {} };
}

export function trainClassifier(classifier, description, category) {
  const c = classifier.docs[category] || { wordCounts: {}, totalWords: 0, docCount: 0 };
  const tokens = tokenize(description);
  tokens.forEach((t) => {
    c.wordCounts[t] = (c.wordCounts[t] || 0) + 1;
    c.totalWords += 1;
    classifier.vocab[t] = true;
  });
  c.docCount += 1;
  classifier.docs[category] = c;
  return classifier;
}

export function predictCategory(classifier, description) {
  const tokens = tokenize(description);
  const vocabSize = Math.max(Object.keys(classifier.vocab).length, 1);
  const totalDocs = Object.values(classifier.docs).reduce((s, d) => s + d.docCount, 0);
  if (totalDocs === 0 || tokens.length === 0) return null;

  const scores = Object.entries(classifier.docs).map(([cat, d]) => {
    if (d.docCount === 0) return { cat, score: -Infinity };
    let logProb = Math.log(d.docCount / totalDocs);
    tokens.forEach((t) => {
      const wc = d.wordCounts[t] || 0;
      logProb += Math.log((wc + 1) / (d.totalWords + vocabSize));
    });
    return { cat, score: logProb, confidence: d.docCount };
  });
  scores.sort((a, b) => b.score - a.score);
  return scores[0]?.score > -Infinity ? scores[0] : null;
}

export function categoryConfidence(classifier, category) {
  const d = classifier.docs[category];
  if (!d) return 0;
  return Math.min(1, d.docCount / 8);
}

/* ------------------------------ Insights -------------------------------- */

export function buildMonthlyTotals(transactions) {
  const byCatMonth = {};
  transactions.forEach((t) => {
    byCatMonth[t.category] = byCatMonth[t.category] || {};
    const mk = monthKey(t.date);
    byCatMonth[t.category][mk] = (byCatMonth[t.category][mk] || 0) + t.amount;
  });
  return byCatMonth;
}

export function detectAnomalies(transactions, currentMonth) {
  const byCatMonth = buildMonthlyTotals(transactions);
  const insights = [];
  Object.entries(byCatMonth).forEach(([cat, months]) => {
    const history = Object.entries(months).filter(([mk]) => mk !== currentMonth).map(([, v]) => v);
    const current = months[currentMonth];
    if (current === undefined || history.length < 2) return;
    const mean = history.reduce((a, b) => a + b, 0) / history.length;
    const variance = history.reduce((a, b) => a + (b - mean) ** 2, 0) / history.length;
    const std = Math.sqrt(variance);
    if (std === 0) return;
    const z = (current - mean) / std;
    if (z > 1.3) {
      insights.push({ cat, type: "high", z, current, mean });
    } else if (z < -1.3 && CATEGORY_INDEX[cat]?.type === "expense") {
      insights.push({ cat, type: "low", z, current, mean });
    }
  });
  return insights.sort((a, b) => Math.abs(b.z) - Math.abs(a.z));
}

export const defaultData = () => ({ transactions: [], targets: {}, classifier: emptyClassifier() });
