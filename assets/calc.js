// Pure calculation functions (shared by pages and tests). No network, no storage of grades on any server.
export const round2 = (x) => Math.round((x + Number.EPSILON) * 100) / 100;

// Default 4.00 letter scale used by many Turkish universities. Users can edit it; universities differ.
export const DEFAULT_LETTERS = [
  { letter: "AA", min: 90, coef: 4.0 },
  { letter: "BA", min: 85, coef: 3.5 },
  { letter: "BB", min: 75, coef: 3.0 },
  { letter: "CB", min: 70, coef: 2.5 },
  { letter: "CC", min: 60, coef: 2.0 },
  { letter: "DC", min: 55, coef: 1.5 },
  { letter: "DD", min: 50, coef: 1.0 },
  { letter: "FD", min: 40, coef: 0.5 },
  { letter: "FF", min: 0, coef: 0.0 },
];

export function weightedAverage(items) {
  // items: [{score, weight}] weights in percent; must sum to 100
  const w = items.reduce((s, i) => s + Number(i.weight), 0);
  if (Math.abs(w - 100) > 1e-9) throw new Error(`Ağırlıkların toplamı 100 olmalı (şu an ${round2(w)}).`);
  for (const i of items) if (!(i.score >= 0 && i.score <= 100)) throw new Error("Notlar 0 ile 100 arasında olmalı.");
  return round2(items.reduce((s, i) => s + i.score * i.weight / 100, 0));
}

// Minimum final score needed so that the weighted average reaches `target` and final >= finalMin.
export function neededFinal({ midterm, midWeight, target, finalMin = 0 }) {
  const fw = 100 - midWeight;
  if (fw <= 0) throw new Error("Final ağırlığı 0'dan büyük olmalı.");
  const raw = (target - midterm * midWeight / 100) / (fw / 100);
  const need = Math.max(raw, finalMin, 0);
  return { need: round2(Math.ceil(need * 100) / 100), possible: need <= 100 };
}

export function letterFor(score, scale = DEFAULT_LETTERS) {
  const sorted = [...scale].sort((a, b) => b.min - a.min);
  return sorted.find((l) => score >= l.min) ?? sorted[sorted.length - 1];
}

// GPA (GNO/AGNO): courses [{credit, coef}] -> credit-weighted mean, 2 decimals (truncation vs rounding varies by university; we round).
export function gpa(courses) {
  const valid = courses.filter((c) => c.credit > 0 && c.coef >= 0);
  const cr = valid.reduce((s, c) => s + c.credit, 0);
  if (!cr) return { gpa: 0, credits: 0 };
  return { gpa: round2(valid.reduce((s, c) => s + c.credit * c.coef, 0) / cr), credits: cr };
}

// Attendance: weekly hours * weeks * limit% -> allowed absence hours.
export function absence({ weeklyHours, weeks = 14, limitPct = 30, used = 0 }) {
  const total = weeklyHours * weeks;
  const allowed = Math.floor(total * limitPct / 100);
  return { total, allowed, remaining: allowed - used, over: used > allowed };
}
