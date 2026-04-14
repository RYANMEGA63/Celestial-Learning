import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  getLessonsByChapter, insertLesson, updateLessonMastered, deleteLesson,
  Lesson, Chapter, Subject,
} from '../../utils/database';
import { Card, Button, Input, EmptyState, ProgressBar } from '../../components/UI';
import { colors, spacing, radius, fontSize } from '../../theme';

interface Props {
  route: { params: { chapter: Chapter; subject: Subject } };
  navigation: any;
}

export default function ChapterDetailScreen({ route, navigation }: Props) {
  const { chapter, subject } = route.params;
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', summary: '' });

  const load = useCallback(async () => {
    const l = await getLessonsByChapter(chapter.id);
    setLessons(l);
  }, [chapter.id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const masteredCount = lessons.filter(l => l.mastered).length;
  const progress = lessons.length > 0 ? masteredCount / lessons.length : 0;

  const handleAdd = async () => {
    if (!form.title.trim()) return;
    await insertLesson(chapter.id, form.title.trim(), form.summary.trim() || undefined);
    setForm({ title: '', summary: '' });
    setShowModal(false);
    await load();
  };

  const toggleMastered = async (lesson: Lesson) => {
    await updateLessonMastered(lesson.id, !lesson.mastered);
    await load();
  };

  const handleDelete = (id: number) => {
    Alert.alert('Supprimer', 'Supprimer cette leçon et tout son contenu ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteLesson(id); await load(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Nav header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <View style={[styles.breadcrumb, { backgroundColor: subject.color + '15' }]}>
            <Ionicons name={subject.icon as any} size={14} color={subject.color} />
            <Text style={[styles.breadcrumbText, { color: subject.color }]}>{subject.name}</Text>
            <Ionicons name="chevron-forward" size={12} color={colors.textMuted} />
            <Text style={styles.breadcrumbChapter} numberOfLines={1}>{chapter.title}</Text>
          </View>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Chapter title */}
      <View style={styles.chapterHeader}>
        <Ionicons name="document-text" size={24} color={subject.color} />
        <Text style={styles.chapterTitle}>{chapter.title}</Text>
      </View>

      {/* Progress */}
      <View style={styles.progressBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.progressLabel}>
            {masteredCount}/{lessons.length} leçons maîtrisées
          </Text>
          <ProgressBar progress={progress} color={subject.color} height={6} />
        </View>
        <Text style={[styles.progressPct, { color: subject.color }]}>{Math.round(progress * 100)}%</Text>
      </View>

      {/* Lesson list */}
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionActions}>
          <Text style={styles.sectionCount}>{lessons.length} leçon{lessons.length !== 1 ? 's' : ''}</Text>
          <Button
            label="Ajouter"
            icon={<Ionicons name="add" size={16} color="#fff" />}
            onPress={() => setShowModal(true)}
            style={styles.smBtn}
          />
        </View>

        {lessons.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="reader-outline" size={40} color={colors.textMuted} />}
            message="Aucune leçon"
            subMessage="Ajoutez des leçons pour organiser vos formules, galerie et remarques"
          />
        ) : lessons.map((lesson, index) => (
          <TouchableOpacity
            key={lesson.id}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('LessonDetail', { lesson, chapter, subject })}
          >
            <Card style={styles.lessonRow}>
              <TouchableOpacity onPress={() => toggleMastered(lesson)} style={styles.checkbox}>
                {lesson.mastered
                  ? <Ionicons name="checkmark-circle" size={26} color={subject.color} />
                  : <Ionicons name="ellipse-outline" size={26} color={colors.textMuted} />
                }
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={[styles.lessonTitle, lesson.mastered && styles.lessonTitleDone]}>
                  {lesson.title}
                </Text>
                {lesson.summary ? (
                  <Text style={styles.lessonSummary} numberOfLines={2}>{lesson.summary}</Text>
                ) : null}
                <View style={styles.lessonMeta}>
                  <View style={styles.metaChip}>
                    <Ionicons name="flask-outline" size={11} color={colors.textMuted} />
                    <Text style={styles.metaText}>Formules</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="images-outline" size={11} color={colors.textMuted} />
                    <Text style={styles.metaText}>Galerie</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="school-outline" size={11} color={colors.textMuted} />
                    <Text style={styles.metaText}>Notes</Text>
                  </View>
                  <View style={styles.metaChip}>
                    <Ionicons name="chatbubble-outline" size={11} color={colors.textMuted} />
                    <Text style={styles.metaText}>Remarques</Text>
                  </View>
                </View>
              </View>
              <TouchableOpacity onPress={() => handleDelete(lesson.id)}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={{ marginLeft: 4 }} />
            </Card>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Lesson Modal */}
      <Modal visible={showModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Nouvelle leçon</Text>
            <Input
              label="Titre de la leçon *"
              value={form.title}
              onChangeText={v => setForm(f => ({ ...f, title: v }))}
              placeholder="ex: Les fonctions dérivées"
              autoFocus
            />
            <Input
              label="Résumé (optionnel)"
              value={form.summary}
              onChangeText={v => setForm(f => ({ ...f, summary: v }))}
              placeholder="Bref résumé de la leçon..."
              multiline
              style={{ minHeight: 60 }}
            />
            <View style={styles.modalBtns}>
              <Button label="Annuler" variant="ghost" onPress={() => { setShowModal(false); setForm({ title: '', summary: '' }); }} style={{ flex: 1 }} />
              <Button label="Ajouter" onPress={handleAdd} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const W = require('react-native').Dimensions.get('window').width;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  breadcrumb: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 6,
  },
  breadcrumbText: { fontSize: fontSize.xs, fontWeight: '600' },
  breadcrumbChapter: { fontSize: fontSize.xs, fontWeight: '600', color: colors.textSecondary, maxWidth: 120 },
  chapterHeader: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.sm,
    paddingHorizontal: spacing.md, marginBottom: spacing.sm,
  },
  chapterTitle: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '800', flex: 1 },
  progressBar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md,
    gap: spacing.md, marginBottom: spacing.sm,
  },
  progressLabel: { color: colors.textSecondary, fontSize: fontSize.xs, marginBottom: 6 },
  progressPct: { fontSize: fontSize.lg, fontWeight: '800' },
  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.sm },
  sectionActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  sectionCount: { color: colors.textSecondary, fontSize: fontSize.sm },
  smBtn: { paddingVertical: 8, paddingHorizontal: spacing.md },
  lessonRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  checkbox: { padding: 2 },
  lessonTitle: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '600' },
  lessonTitleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
  lessonSummary: { color: colors.textSecondary, fontSize: fontSize.xs, marginTop: 2 },
  lessonMeta: { flexDirection: 'row', gap: spacing.sm, marginTop: 6, flexWrap: 'wrap' },
  metaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: colors.bgInput, borderRadius: radius.sm, paddingHorizontal: 6, paddingVertical: 2,
  },
  metaText: { color: colors.textMuted, fontSize: 10, fontWeight: '500' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: colors.bgModal, borderRadius: radius.xl, padding: spacing.lg, width: W - 40 },
  modalTitle: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '800', marginBottom: spacing.lg },
  modalBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
