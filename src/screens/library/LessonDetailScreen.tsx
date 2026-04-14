import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal,
  Alert, Image, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import {
  getFormulasByLesson, insertFormula, deleteFormula,
  getImagesByLesson, insertImage, deleteImage,
  getLessonGrades, insertLessonGrade, deleteLessonGrade,
  getRemarksByLesson, insertRemark, deleteRemark,
  Lesson, Chapter, Subject, Formula, LessonImage, LessonGrade, Remark,
} from '../../utils/database';
import { LatexView } from '../../components/LatexView';
import { Card, Button, Input, EmptyState, Badge, GradePill } from '../../components/UI';
import { colors, spacing, radius, fontSize } from '../../theme';
import { formatDate } from '../../utils/gradeUtils';

const { width: W } = Dimensions.get('window');

interface Props {
  route: { params: { lesson: Lesson; chapter: Chapter; subject: Subject } };
  navigation: any;
}

type Tab = 'formulas' | 'images' | 'grades' | 'remarks';

export default function LessonDetailScreen({ route, navigation }: Props) {
  const { lesson, chapter, subject } = route.params;
  const [activeTab, setActiveTab] = useState<Tab>('formulas');

  // Data state
  const [formulas, setFormulas] = useState<Formula[]>([]);
  const [images, setImages] = useState<LessonImage[]>([]);
  const [grades, setGrades] = useState<LessonGrade[]>([]);
  const [remarks, setRemarks] = useState<Remark[]>([]);

  // Modals state
  const [showFormulaModal, setShowFormulaModal] = useState(false);
  const [formulaForm, setFormulaForm] = useState({ title: '', latex: '', category: '' });
  const [previewLatex, setPreviewLatex] = useState(false);

  const [viewingImage, setViewingImage] = useState<LessonImage | null>(null);

  const [showGradeModal, setShowGradeModal] = useState(false);
  const [gradeForm, setGradeForm] = useState({ value: '', base: '20', date: new Date().toISOString().slice(0, 10), note: '' });

  const [showRemarkModal, setShowRemarkModal] = useState(false);
  const [remarkForm, setRemarkForm] = useState({ content: '', priority: 'normal' });

  const load = useCallback(async () => {
    const [f, i, g, r] = await Promise.all([
      getFormulasByLesson(lesson.id),
      getImagesByLesson(lesson.id),
      getLessonGrades(lesson.id),
      getRemarksByLesson(lesson.id),
    ]);
    setFormulas(f);
    setImages(i);
    setGrades(g);
    setRemarks(r);
  }, [lesson.id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  // ─── Formulas ─────────────────────────────────────────
  const handleAddFormula = async () => {
    if (!formulaForm.title.trim() || !formulaForm.latex.trim()) {
      Alert.alert('Erreur', 'Titre et formule LaTeX requis.');
      return;
    }
    await insertFormula({ lesson_id: lesson.id, ...formulaForm });
    setFormulaForm({ title: '', latex: '', category: '' });
    setShowFormulaModal(false);
    await load();
  };

  const handleDeleteFormula = (id: number) => {
    Alert.alert('Supprimer', 'Supprimer cette formule ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteFormula(id); await load(); } },
    ]);
  };

  // ─── Images ───────────────────────────────────────────
  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      await insertImage(lesson.id, result.assets[0].uri);
      await load();
    }
  };

  const handleCamera = async () => {
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      await insertImage(lesson.id, result.assets[0].uri);
      await load();
    }
  };

  const handleDeleteImage = (id: number) => {
    Alert.alert('Supprimer', 'Supprimer cette image ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteImage(id); await load(); } },
    ]);
  };

  // ─── Grades ───────────────────────────────────────────
  const handleAddGrade = async () => {
    const val = parseFloat(gradeForm.value);
    const base = parseFloat(gradeForm.base);
    if (isNaN(val) || val < 0 || val > base) {
      Alert.alert('Erreur', `La note doit être entre 0 et ${base}.`);
      return;
    }
    await insertLessonGrade({
      lesson_id: lesson.id,
      value: val,
      base,
      date: gradeForm.date,
      note: gradeForm.note,
    });
    setShowGradeModal(false);
    setGradeForm({ value: '', base: '20', date: new Date().toISOString().slice(0, 10), note: '' });
    await load();
  };

  const handleDeleteGrade = (id: number) => {
    Alert.alert('Supprimer', 'Supprimer cette note ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteLessonGrade(id); await load(); } },
    ]);
  };

  // ─── Remarks ──────────────────────────────────────────
  const handleAddRemark = async () => {
    if (!remarkForm.content.trim()) return;
    await insertRemark(lesson.id, remarkForm.content.trim(), remarkForm.priority);
    setShowRemarkModal(false);
    setRemarkForm({ content: '', priority: 'normal' });
    await load();
  };

  const handleDeleteRemark = (id: number) => {
    Alert.alert('Supprimer', 'Supprimer cette remarque ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteRemark(id); await load(); } },
    ]);
  };

  const TABS: { key: Tab; label: string; icon: string }[] = [
    { key: 'formulas', label: 'Formules', icon: 'flask' },
    { key: 'images', label: 'Galerie', icon: 'images' },
    { key: 'grades', label: 'Notes', icon: 'school' },
    { key: 'remarks', label: 'Remarques', icon: 'chatbubble' },
  ];

  return (
    <View style={styles.container}>
      {/* Nav header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.breadcrumbScroll}>
          <View style={[styles.breadcrumb, { backgroundColor: subject.color + '15' }]}>
            <Ionicons name={subject.icon as any} size={12} color={subject.color} />
            <Text style={[styles.breadcrumbText, { color: subject.color }]}>{subject.name}</Text>
            <Ionicons name="chevron-forward" size={10} color={colors.textMuted} />
            <Text style={styles.breadcrumbText}>{chapter.title}</Text>
            <Ionicons name="chevron-forward" size={10} color={colors.textMuted} />
            <Text style={[styles.breadcrumbText, { color: colors.textPrimary }]} numberOfLines={1}>{lesson.title}</Text>
          </View>
        </ScrollView>
      </View>

      {/* Tab bar */}
      <View style={styles.tabBar}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && { borderBottomColor: subject.color, borderBottomWidth: 2 }]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons
              name={tab.icon as any}
              size={16}
              color={activeTab === tab.key ? subject.color : colors.textMuted}
            />
            <Text style={[styles.tabLabel, activeTab === tab.key && { color: subject.color }]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Content */}
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* ── FORMULAS ── */}
        {activeTab === 'formulas' && (
          <>
            <View style={styles.sectionActions}>
              <Text style={styles.sectionCount}>{formulas.length} formule{formulas.length !== 1 ? 's' : ''}</Text>
              <Button label="Ajouter" icon={<Ionicons name="add" size={16} color="#fff" />} onPress={() => setShowFormulaModal(true)} style={styles.smBtn} />
            </View>
            {formulas.length === 0 ? (
              <EmptyState icon={<Ionicons name="flask-outline" size={40} color={colors.textMuted} />} message="Aucune formule" subMessage="Ajoutez vos formules mathématiques ou physiques" />
            ) : formulas.map(f => (
              <Card key={f.id} style={styles.contentCard}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{f.title}</Text>
                  <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
                    {f.category && <Badge label={f.category} color={subject.color} />}
                    <TouchableOpacity onPress={() => handleDeleteFormula(f.id)}>
                      <Ionicons name="trash-outline" size={16} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
                <LatexView latex={f.latex} height={90} />
                <Text style={styles.latexRaw}>{f.latex}</Text>
              </Card>
            ))}
          </>
        )}

        {/* ── IMAGES ── */}
        {activeTab === 'images' && (
          <>
            <View style={styles.sectionActions}>
              <Text style={styles.sectionCount}>{images.length} image{images.length !== 1 ? 's' : ''}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                <TouchableOpacity style={[styles.imgBtn, { backgroundColor: subject.color }]} onPress={handleCamera}>
                  <Ionicons name="camera" size={18} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity style={[styles.imgBtn, { backgroundColor: subject.color + '88' }]} onPress={handlePickImage}>
                  <Ionicons name="image" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
            {images.length === 0 ? (
              <EmptyState icon={<Ionicons name="images-outline" size={40} color={colors.textMuted} />} message="Aucune image" subMessage="Photographiez vos cours ou exercices" />
            ) : (
              <View style={styles.imageGrid}>
                {images.map(img => (
                  <TouchableOpacity key={img.id} onPress={() => setViewingImage(img)} style={styles.imageTile}>
                    <Image source={{ uri: img.uri }} style={styles.imageThumb} resizeMode="cover" />
                    <TouchableOpacity style={styles.imageDelete} onPress={() => handleDeleteImage(img.id)}>
                      <Ionicons name="close-circle" size={22} color={colors.danger} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {/* ── GRADES ── */}
        {activeTab === 'grades' && (
          <>
            <View style={styles.sectionActions}>
              <Text style={styles.sectionCount}>{grades.length} note{grades.length !== 1 ? 's' : ''}</Text>
              <Button label="Ajouter" icon={<Ionicons name="add" size={16} color="#fff" />} onPress={() => setShowGradeModal(true)} style={styles.smBtn} />
            </View>
            {grades.length === 0 ? (
              <EmptyState icon={<Ionicons name="school-outline" size={40} color={colors.textMuted} />} message="Aucune note" subMessage="Ajoutez les notes obtenues sur cette leçon" />
            ) : grades.map(g => (
              <Card key={g.id} style={styles.gradeRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.gradeDate}>{formatDate(g.date)}</Text>
                  {g.note ? <Text style={styles.gradeNote}>{g.note}</Text> : null}
                </View>
                <View style={styles.gradeRight}>
                  <GradePill value={g.value} base={g.base} size="lg" />
                  <TouchableOpacity onPress={() => handleDeleteGrade(g.id)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </>
        )}

        {/* ── REMARKS ── */}
        {activeTab === 'remarks' && (
          <>
            <View style={styles.sectionActions}>
              <Text style={styles.sectionCount}>{remarks.length} remarque{remarks.length !== 1 ? 's' : ''}</Text>
              <Button label="Ajouter" icon={<Ionicons name="add" size={16} color="#fff" />} onPress={() => setShowRemarkModal(true)} style={styles.smBtn} />
            </View>
            {remarks.length === 0 ? (
              <EmptyState icon={<Ionicons name="chatbubble-outline" size={40} color={colors.textMuted} />} message="Aucune remarque" subMessage="Notez les points importants ou les difficultés" />
            ) : remarks.map(r => (
              <Card key={r.id} style={styles.contentCard}>
                <View style={styles.cardHeader}>
                  <Badge label={r.priority} color={r.priority === 'high' ? colors.danger : r.priority === 'low' ? colors.info : colors.warning} />
                  <TouchableOpacity onPress={() => handleDeleteRemark(r.id)}>
                    <Ionicons name="trash-outline" size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.remarkContent}>{r.content}</Text>
              </Card>
            ))}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Formula Modal */}
      <Modal visible={showFormulaModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Nouvelle formule</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Input label="Titre *" value={formulaForm.title} onChangeText={v => setFormulaForm(f => ({ ...f, title: v }))} placeholder="ex: Équation de Newton" />
              <Input label="Catégorie" value={formulaForm.category} onChangeText={v => setFormulaForm(f => ({ ...f, category: v }))} placeholder="ex: Mécanique" />
              <Input
                label="LaTeX *"
                value={formulaForm.latex}
                onChangeText={v => setFormulaForm(f => ({ ...f, latex: v }))}
                placeholder="ex: F = ma"
                multiline
                style={{ minHeight: 70 }}
              />
              <TouchableOpacity style={styles.previewToggle} onPress={() => setPreviewLatex(!previewLatex)}>
                <Ionicons name={previewLatex ? 'eye-off' : 'eye'} size={16} color={colors.accent} />
                <Text style={styles.previewToggleText}>{previewLatex ? 'Masquer' : 'Aperçu'} LaTeX</Text>
              </TouchableOpacity>
              {previewLatex && formulaForm.latex.length > 0 && (
                <LatexView latex={formulaForm.latex} height={100} style={{ marginBottom: spacing.md }} />
              )}
              <View style={styles.modalBtns}>
                <Button label="Annuler" variant="ghost" onPress={() => setShowFormulaModal(false)} style={{ flex: 1 }} />
                <Button label="Ajouter" onPress={handleAddFormula} style={{ flex: 1 }} />
              </View>
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Add Grade Modal */}
      <Modal visible={showGradeModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Ajouter une note</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Input label="Note *" value={gradeForm.value} onChangeText={v => setGradeForm(f => ({ ...f, value: v }))} keyboardType="decimal-pad" placeholder="15" containerStyle={{ flex: 1 }} />
              <Input label="Sur" value={gradeForm.base} onChangeText={v => setGradeForm(f => ({ ...f, base: v }))} keyboardType="decimal-pad" placeholder="20" containerStyle={{ flex: 1 }} />
            </View>
            <Input label="Date" value={gradeForm.date} onChangeText={v => setGradeForm(f => ({ ...f, date: v }))} placeholder="YYYY-MM-DD" />
            <Input label="Commentaire" value={gradeForm.note} onChangeText={v => setGradeForm(f => ({ ...f, note: v }))} placeholder="Ex: QCM..." />
            <View style={styles.modalBtns}>
              <Button label="Annuler" variant="ghost" onPress={() => setShowGradeModal(false)} style={{ flex: 1 }} />
              <Button label="Ajouter" onPress={handleAddGrade} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Remark Modal */}
      <Modal visible={showRemarkModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Nouvelle remarque</Text>
            <Input
              label="Remarque *"
              value={remarkForm.content}
              onChangeText={v => setRemarkForm(f => ({ ...f, content: v }))}
              placeholder="Ex: Difficile à comprendre..."
              multiline
              style={{ minHeight: 80 }}
            />
            <Text style={styles.inputLabel}>Priorité</Text>
            <View style={styles.priorityRow}>
              {['low', 'normal', 'high'].map(p => (
                <TouchableOpacity
                  key={p}
                  style={[styles.priorityChip, remarkForm.priority === p && { backgroundColor: subject.color, borderColor: subject.color }]}
                  onPress={() => setRemarkForm(f => ({ ...f, priority: p }))}
                >
                  <Text style={[styles.priorityText, remarkForm.priority === p && { color: '#fff', fontWeight: '700' }]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalBtns}>
              <Button label="Annuler" variant="ghost" onPress={() => setShowRemarkModal(false)} style={{ flex: 1 }} />
              <Button label="Ajouter" onPress={handleAddRemark} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Image viewer Modal */}
      <Modal visible={!!viewingImage} animationType="fade" transparent>
        <View style={styles.imageViewer}>
          <TouchableOpacity style={styles.viewerClose} onPress={() => setViewingImage(null)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {viewingImage && (
            <Image source={{ uri: viewingImage.uri }} style={styles.viewerImage} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  breadcrumbScroll: { alignItems: 'center', paddingRight: spacing.xl },
  breadcrumb: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 8,
  },
  breadcrumbText: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textSecondary },
  tabBar: {
    flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border,
    marginBottom: spacing.sm,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: spacing.xs, paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  sectionActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  sectionCount: { color: colors.textSecondary, fontSize: fontSize.sm },
  smBtn: { paddingVertical: 8, paddingHorizontal: spacing.md },
  contentCard: { marginBottom: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  cardTitle: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '700', flex: 1 },
  latexRaw: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: spacing.xs, fontFamily: 'monospace' },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  imageTile: { position: 'relative', width: (W - spacing.md * 2 - spacing.sm * 2) / 3, aspectRatio: 1 },
  imageThumb: { width: '100%', height: '100%', borderRadius: radius.md },
  imageDelete: { position: 'absolute', top: -8, right: -8 },
  imgBtn: { width: 40, height: 40, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  gradeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  gradeDate: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '600' },
  gradeNote: { color: colors.textSecondary, fontSize: fontSize.xs, marginTop: 2 },
  gradeRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  deleteBtn: { padding: 4 },
  remarkContent: { color: colors.textPrimary, fontSize: fontSize.md, lineHeight: 22 },
  previewToggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginBottom: spacing.md },
  previewToggleText: { color: colors.accent, fontSize: fontSize.sm, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: colors.bgModal, borderRadius: radius.xl, padding: spacing.lg, width: W - 40 },
  modalSheet: {
    backgroundColor: colors.bgModal, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing.lg, maxHeight: '90%', width: '100%', position: 'absolute', bottom: 0,
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.md },
  modalTitle: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '800', marginBottom: spacing.lg },
  modalBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg },
  inputLabel: { color: colors.textSecondary, fontSize: fontSize.sm, marginBottom: spacing.xs, fontWeight: '600' },
  priorityRow: { flexDirection: 'row', gap: spacing.sm },
  priorityChip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 6 },
  priorityText: { color: colors.textSecondary, fontSize: fontSize.sm },
  imageViewer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.95)', alignItems: 'center', justifyContent: 'center' },
  viewerClose: { position: 'absolute', top: 50, right: 20, zIndex: 10 },
  viewerImage: { width: W, height: W * 1.3 },
});
