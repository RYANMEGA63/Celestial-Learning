import { Grade, Subject } from './database';

// Normalize grade to /20 scale
export const normalizeGrade = (value: number, base: number): number => {
  return (value / base) * 20;
};

// Internal helper for simple average of grades with their internal coefficient
const computeWeightedCategoryAverage = (grades: Grade[]): number | null => {
  if (grades.length === 0) return null;
  let totalW = 0;
  let sum = 0;
  for (const g of grades) {
    const w = g.coefficient;
    sum += normalizeGrade(g.value, g.base) * w;
    totalW += w;
  }
  return totalW > 0 ? sum / totalW : 0;
};

export interface SubjectAvgResult {
  average: number;
  breakdown: {
    homework: number | null;
    tp: number | null;
    test: number | null;
    exam: number | null;
  };
}

// Compute average per subject (Bulletin Logic: Categories have global weights)
export const computeAverageBySubject = (grades: Grade[]): Record<string, SubjectAvgResult> => {
  const grouped: Record<string, Grade[]> = {};
  for (const g of grades) {
    if (!grouped[g.subject_name]) grouped[g.subject_name] = [];
    grouped[g.subject_name].push(g);
  }

  const result: Record<string, SubjectAvgResult> = {};

  for (const [subject, gs] of Object.entries(grouped)) {
    // Separate by type
    const hw = gs.filter(g => g.type === 'homework');
    const tp = gs.filter(g => g.type === 'tp');
    const test = gs.filter(g => g.type === 'test');
    const exam = gs.filter(g => g.type === 'exam');

    const hwAvg = computeWeightedCategoryAverage(hw);
    const tpAvg = computeWeightedCategoryAverage(tp);
    const testAvg = computeWeightedCategoryAverage(test);
    const examAvg = computeWeightedCategoryAverage(exam);

    let totalWeight = 0;
    let weightedSum = 0;

    // Apply global weights (Exam counts * 2)
    if (hwAvg !== null) { weightedSum += hwAvg * 1; totalWeight += 1; }
    if (tpAvg !== null) { weightedSum += tpAvg * 1; totalWeight += 1; }
    if (testAvg !== null) { weightedSum += testAvg * 1; totalWeight += 1; }
    if (examAvg !== null) { weightedSum += examAvg * 2; totalWeight += 2; }

    const finalAvg = totalWeight > 0 ? weightedSum / totalWeight : 0;
    
    result[subject] = {
      average: finalAvg,
      breakdown: { homework: hwAvg, tp: tpAvg, test: testAvg, exam: examAvg }
    };
  }

  return result;
};

// Compute General Average combining Subject Averages with Subject Coefficients
export const computeGeneralAverage = (subjectResults: Record<string, SubjectAvgResult>, subjects: Subject[]): number => {
  const keys = Object.keys(subjectResults);
  if (keys.length === 0) return 0;

  let totalWeight = 0;
  let weightedSum = 0;

  for (const subjName of keys) {
    const subjData = subjects.find(s => s.name === subjName);
    const w = subjData ? subjData.coefficient : 1; // fallback to 1 if no subject found
    weightedSum += subjectResults[subjName].average * w;
    totalWeight += w;
  }

  return totalWeight > 0 ? weightedSum / totalWeight : 0;
};

// legacy simulateNeededGrade kept for simulator basic functionality
export const simulateNeededGrade = (
  grades: Grade[],
  targetAverage: number,
  newCoefficient: number,
  newBase: number = 20
): number => {
  if (grades.length === 0) return targetAverage;
  let totalWeight = 0;
  let weightedSum = 0;
  for (const g of grades) {
    const normalized = normalizeGrade(g.value, g.base);
    weightedSum += normalized * g.coefficient;
    totalWeight += g.coefficient;
  }
  const needed20 = (targetAverage * (totalWeight + newCoefficient) - weightedSum) / newCoefficient;
  return (needed20 / 20) * newBase;
};

// Format grade label
export const formatGrade = (value: number, base: number): string => {
  return `${value.toFixed(2)}/${base}`;
};

// Color based on normalized grade
export const gradeColor = (value: number, base: number): string => {
  const pct = value / base;
  if (pct >= 0.8) return '#10b981';
  if (pct >= 0.6) return '#f59e0b';
  if (pct >= 0.4) return '#f97316';
  return '#ef4444';
};

// Parse ISO date to display string
export const formatDate = (isoDate: string): string => {
  const d = new Date(isoDate);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const typeLabel = (type: string): string => {
  const map: Record<string, string> = {
    exam: 'Examen (x2)',
    test: 'Contrôle',
    tp: 'TP',
    homework: 'Devoir',
  };
  return map[type] ?? type;
};
