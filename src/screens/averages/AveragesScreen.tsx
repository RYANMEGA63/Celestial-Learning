import React, { useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ALGERIAN_FILIERES, Filiere, FiliereSubject } from '../../data/algerianFilieres';
import { colors, spacing, radius, fontSize } from '../../theme';

interface SubjectValues {
  eval: string;
  dev: string;
  tp: string;
  exam: string;
}

const LEVELS = ['1AS', '2AS', '3AS'];

export default function AveragesScreen() {
  const [selectedLevel, setSelectedLevel] = useState<string>('3AS');
  
  // Filter filieres by selected level
  const availableFilieres = useMemo(() => 
    ALGERIAN_FILIERES.filter(f => f.level === selectedLevel), 
  [selectedLevel]);

  const [selectedFiliereId, setSelectedFiliereId] = useState<string>(availableFilieres[0]?.id || '');
  const [grades, setGrades] = useState<Record<string, SubjectValues>>({});

  // Reset selected filiere when level changes
  useEffect(() => {
    if (availableFilieres.length > 0) {
      setSelectedFiliereId(availableFilieres[0].id);
    }
  }, [availableFilieres]);

  const filiere = availableFilieres.find(f => f.id === selectedFiliereId);

  const handleGradeChange = (subjectId: string, field: keyof SubjectValues, value: string) => {
    let val = value.replace(',', '.');
    if (val !== '' && isNaN(Number(val))) return;
    if (Number(val) > 20) val = '20';

    setGrades(prev => ({
      ...prev,
      [subjectId]: {
        ...(prev[subjectId] || { eval: '', dev: '', tp: '', exam: '' }),
        [field]: val,
      }
    }));
  };

  const computeSubjectAverage = (input: SubjectValues | undefined, subj: FiliereSubject): number | null => {
    if (!input) return null;
    const ev = parseFloat(input.eval);
    const dev = parseFloat(input.dev);
    const tp = parseFloat(input.tp);
    const ex = parseFloat(input.exam);

    const hasEval = !isNaN(ev);
    const hasDev = !isNaN(dev);
    const hasTp = !isNaN(tp) && subj.hasTP;
    const hasEx = !isNaN(ex);

    let sum = 0;
    let div = 0;

    if (hasEval) { sum += ev; div += 1; }
    if (hasDev) { sum += dev; div += 1; }
    if (hasTp) { sum += tp; div += 1; }
    if (hasEx) { sum += ex * 2; div += 2; }

    if (div === 0) return null;
    return sum / div;
  };

  const { generalAverage, totalCoefs, missingData } = useMemo(() => {
    if (!filiere) return { generalAverage: 0, totalCoefs: 0, missingData: false };

    let sumWeighted = 0;
    let sumCoefs = 0;
    let missing = false;

    filiere.subjects.forEach(subj => {
      const avg = computeSubjectAverage(grades[subj.id], subj);
      
      if (avg !== null) {
        if (subj.isOptional) {
          if (avg > 10) {
            sumWeighted += (avg - 10) * subj.coefficient;
          }
        } else {
          sumWeighted += avg * subj.coefficient;
          sumCoefs += subj.coefficient;
        }
      } else if (!subj.isOptional) {
        missing = true;
      }
    });

    return {
      generalAverage: sumCoefs > 0 ? sumWeighted / sumCoefs : 0,
      totalCoefs: sumCoefs,
      missingData: missing,
    };
  }, [filiere, grades]);

  const getAvgColor = (avg: number) => {
    if (avg >= 16) return colors.success;
    if (avg >= 12) return colors.info;
    if (avg >= 10) return colors.warning;
    return colors.danger;
  };

  const generalColor = getAvgColor(generalAverage);

  if (!filiere) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Simulateur de Notes</Text>
        <Text style={styles.headerSub}>Calcul de bulletin Lycée d'Algérie</Text>
      </View>

      {/* Selectors */}
      <View style={styles.selectorContainer}>
        {/* Level Selector */}
        <View style={styles.levelRow}>
          {LEVELS.map(lvl => (
            <TouchableOpacity
              key={lvl}
              style={[styles.levelBtn, selectedLevel === lvl && styles.levelBtnActive]}
              onPress={() => setSelectedLevel(lvl)}
            >
              <Text style={[styles.levelTxt, selectedLevel === lvl && styles.levelTxtActive]}>{lvl}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Filiere Selector */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filiereRow}>
          {availableFilieres.map(f => (
            <TouchableOpacity
              key={f.id}
              style={[styles.filiereChip, selectedFiliereId === f.id && styles.filiereChipActive]}
              onPress={() => setSelectedFiliereId(f.id)}
            >
              <Text style={[styles.filiereTxt, selectedFiliereId === f.id && styles.filiereTxtActive]}>
                {f.name.replace('Tronc Commun', 'TC').replace('Sciences Expérimentales', 'Sciences Exp.')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Result Card Stickied Below Selectors */}
      <View style={[styles.resultCard, { borderColor: generalAverage >= 10 ? generalColor : colors.border }]}>
        <View style={styles.resultInner}>
          <View>
            <Text style={styles.resultLabel}>Moyenne Générale</Text>
            <Text style={[styles.resultValue, { color: generalAverage > 0 ? generalColor : colors.textMuted }]}>
              {generalAverage > 0 ? generalAverage.toFixed(2) : '--.--'}<Text style={styles.resultBase}>/20</Text>
            </Text>
          </View>
          <View style={styles.resultRight}>
            <Text style={styles.totalCoefLabel}>Total Coef.</Text>
            <Text style={styles.totalCoefValue}>{totalCoefs}</Text>
          </View>
        </View>
        {missingData && generalAverage > 0 && (
          <Text style={styles.warningText}>⚠️ Calcul provisoire (notes manquantes).</Text>
        )}
      </View>

      {/* The Table */}
      <View style={styles.tableCard}>
        {/* Table Header */}
        <View style={styles.tableHeader}>
          <Text style={[styles.thMatiere, styles.thText]}>Matière (C)</Text>
          <Text style={[styles.thCol, styles.thText]}>Eval.</Text>
          <Text style={[styles.thCol, styles.thText]}>Dev.</Text>
          <Text style={[styles.thCol, styles.thText]}>TP</Text>
          <Text style={[styles.thCol, styles.thText]}>Exam</Text>
          <Text style={[styles.thMoy, styles.thText]}>Moy.</Text>
        </View>

        {/* Table Body */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 150 }}>
          {filiere.subjects.map((subj, index) => {
            const vals = grades[subj.id] || { eval: '', dev: '', tp: '', exam: '' };
            const subjAvg = computeSubjectAverage(vals, subj);
            const isEven = index % 2 === 0;

            return (
              <View key={subj.id} style={[styles.tableRow, isEven && styles.tableRowEven]}>
                
                {/* Subject Info Column */}
                <View style={styles.colMatiere}>
                  <Text style={styles.subjectName} numberOfLines={2}>
                    {subj.name} {subj.isOptional && '(+)'}
                  </Text>
                  <Text style={styles.subjectCoef}>c.{subj.coefficient}</Text>
                </View>

                {/* Inputs Columns */}
                <View style={styles.colInput}>
                  <TextInput
                    style={styles.cellInput}
                    value={vals.eval}
                    onChangeText={v => handleGradeChange(subj.id, 'eval', v)}
                    keyboardType="numeric"
                    placeholder="--"
                    placeholderTextColor={colors.border}
                  />
                </View>
                <View style={styles.colInput}>
                  <TextInput
                    style={styles.cellInput}
                    value={vals.dev}
                    onChangeText={v => handleGradeChange(subj.id, 'dev', v)}
                    keyboardType="numeric"
                    placeholder="--"
                    placeholderTextColor={colors.border}
                  />
                </View>
                <View style={[styles.colInput, !subj.hasTP && styles.cellDisabled]}>
                  <TextInput
                    style={[styles.cellInput, !subj.hasTP && { color: 'transparent' }]}
                    value={vals.tp}
                    onChangeText={v => handleGradeChange(subj.id, 'tp', v)}
                    keyboardType="numeric"
                    placeholder="--"
                    placeholderTextColor={colors.border}
                    editable={subj.hasTP}
                  />
                </View>
                <View style={[styles.colInput, styles.colExam]}>
                  <TextInput
                    style={[styles.cellInput, styles.cellInputExam]}
                    value={vals.exam}
                    onChangeText={v => handleGradeChange(subj.id, 'exam', v)}
                    keyboardType="numeric"
                    placeholder="--"
                    placeholderTextColor={colors.border}
                  />
                </View>

                {/* Average Column */}
                <View style={styles.colMoy}>
                  {subjAvg !== null ? (
                    <View style={[styles.miniPill, { backgroundColor: getAvgColor(subjAvg) + '22' }]}>
                      <Text style={[styles.miniPillText, { color: getAvgColor(subjAvg) }]}>
                        {subjAvg.toFixed(2)}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.emptyMoy}>--</Text>
                  )}
                </View>
              </View>
            );
          })}
        </ScrollView>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: spacing.md, paddingTop: spacing.xl, paddingBottom: spacing.sm,
  },
  headerTitle: { color: colors.textPrimary, fontSize: fontSize.xxl, fontWeight: '800' },
  headerSub: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 2 },
  
  selectorContainer: { backgroundColor: colors.bgCard, borderBottomWidth: 1, borderColor: colors.border, paddingBottom: spacing.sm },
  
  levelRow: { flexDirection: 'row', paddingHorizontal: spacing.md, marginVertical: spacing.md, gap: spacing.md },
  levelBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.md, backgroundColor: colors.bgInput, borderWidth: 1, borderColor: colors.border },
  levelBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  levelTxt: { color: colors.textSecondary, fontWeight: '700', fontSize: fontSize.md },
  levelTxtActive: { color: '#fff' },

  filiereRow: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm },
  filiereChip: { 
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.full, 
    borderWidth: 1, borderColor: colors.border, marginRight: spacing.sm, backgroundColor: colors.bgInput 
  },
  filiereChipActive: { backgroundColor: colors.border, borderColor: colors.textSecondary },
  filiereTxt: { color: colors.textSecondary, fontSize: fontSize.sm, fontWeight: '600' },
  filiereTxtActive: { color: colors.textPrimary },

  resultCard: { 
    marginHorizontal: spacing.md, marginVertical: spacing.md, padding: spacing.md, 
    backgroundColor: colors.bgCard, borderRadius: radius.lg, borderWidth: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3
  },
  resultInner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultLabel: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: '700', textTransform: 'uppercase' },
  resultValue: { fontSize: 40, fontWeight: '900', marginTop: 2 },
  resultBase: { fontSize: fontSize.lg, color: colors.textMuted },
  resultRight: { alignItems: 'flex-end' },
  totalCoefLabel: { color: colors.textSecondary, fontSize: fontSize.xs, fontWeight: '600' },
  totalCoefValue: { color: colors.textPrimary, fontSize: fontSize.lg, fontWeight: '800' },
  warningText: { color: colors.warning, fontSize: 11, marginTop: spacing.xs },

  tableCard: {
    flex: 1,
    marginHorizontal: spacing.sm,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    overflow: 'hidden',
    borderWidth: 1, borderColor: colors.border,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: colors.bgInput,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1, borderColor: colors.border,
  },
  thText: { color: colors.textSecondary, fontSize: 11, fontWeight: '800', textTransform: 'uppercase', textAlign: 'center' },
  thMatiere: { flex: 2.2, textAlign: 'left', paddingLeft: spacing.sm },
  thCol: { flex: 1 },
  thMoy: { flex: 1.5 },

  tableRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1, borderColor: colors.border + '55',
  },
  tableRowEven: { backgroundColor: colors.bgInput + '44' },

  colMatiere: { flex: 2.2, paddingLeft: spacing.sm, paddingRight: 4, justifyContent: 'center' },
  subjectName: { color: colors.textPrimary, fontSize: 13, fontWeight: '600', lineHeight: 16 },
  subjectCoef: { color: colors.textMuted, fontSize: 10, marginTop: 2, fontWeight: '700' },

  colInput: { flex: 1, paddingHorizontal: 2 },
  colExam: { backgroundColor: colors.primary + '11', borderRadius: 4 }, // Slight highlight for Exam column
  cellDisabled: { opacity: 0.2 },
  cellInput: { 
    backgroundColor: colors.bgInput, 
    borderRadius: 4, 
    paddingVertical: 6, 
    textAlign: 'center', 
    color: colors.textPrimary, 
    fontSize: 13, 
    fontWeight: '600',
    borderWidth: 1, borderColor: colors.border + '60'
  },
  cellInputExam: { borderColor: colors.primary + '50', color: colors.primary, fontWeight: '800' },

  colMoy: { flex: 1.5, alignItems: 'center', justifyContent: 'center' },
  miniPill: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 4, minWidth: 40, alignItems: 'center' },
  miniPillText: { fontWeight: '800', fontSize: 12 },
  emptyMoy: { color: colors.textMuted, fontSize: 12, fontWeight: '600' }
});
