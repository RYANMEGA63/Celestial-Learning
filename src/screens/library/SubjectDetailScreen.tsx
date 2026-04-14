import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  getChaptersBySubject, insertChapter, updateChapterMastered, deleteChapter,
  Chapter, Subject,
} from '../../utils/database';
import { Card, Button, Input, EmptyState, ProgressBar } from '../../components/UI';
import { colors, spacing, radius, fontSize } from '../../theme';

interface Props {
  route: { params: { subject: Subject } };
  navigation: any;
}

export default function SubjectDetailScreen({ route, navigation }: Props) {
  const { subject } = route.params;
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [showChapterModal, setShowChapterModal] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState('');

  const load = useCallback(async () => {
    const c = await getChaptersBySubject(subject.id);
    setChapters(c);
  }, [subject.id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const masteredCount = chapters.filter(c => c.mastered).length;
  const progress = chapters.length > 0 ? masteredCount / chapters.length : 0;

  const handleAddChapter = async () => {
    if (!newChapterTitle.trim()) return;
    await insertChapter(subject.id, newChapterTitle.trim());
    setNewChapterTitle('');
    setShowChapterModal(false);
    await load();
  };

  const toggleMastered = async (ch: Chapter) => {
    await updateChapterMastered(ch.id, !ch.mastered);
    await load();
  };

  const handleDeleteChapter = (id: number) => {
    Alert.alert('Supprimer', 'Supprimer ce chapitre et toutes ses leçons ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteChapter(id); await load(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Nav header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <View style={[styles.subjectBadge, { backgroundColor: subject.color + '22' }]}>
          <Ionicons name={subject.icon as any} size={18} color={subject.color} />
          <Text style={[styles.subjectTitle, { color: subject.color }]}>{subject.name}</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Progress summary */}
      <View style={styles.progressBar}>
        <View style={{ flex: 1 }}>
          <Text style={styles.progressLabel}>
            {masteredCount}/{chapters.length} chapitres maîtrisés
          </Text>
          <ProgressBar progress={progress} color={subject.color} height={6} />
        </View>
        <Text style={[styles.progressPct, { color: subject.color }]}>{Math.round(progress * 100)}%</Text>
      </View>

      {/* Chapter list */}
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.sectionActions}>
          <Text style={styles.sectionCount}>{chapters.length} chapitre{chapters.length !== 1 ? 's' : ''}</Text>
          <Button
            label="Ajouter"
            icon={<Ionicons name="add" size={16} color="#fff" />}
            onPress={() => setShowChapterModal(true)}
            style={styles.smBtn}
          />
        </View>

        {chapters.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="list-outline" size={40} color={colors.textMuted} />}
            message="Aucun chapitre"
            subMessage="Ajoutez vos chapitres pour organiser vos cours"
          />
        ) : chapters.map(ch => (
          <TouchableOpacity
            key={ch.id}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('ChapterDetail', { chapter: ch, subject })}
          >
            <Card style={styles.chapterRow}>
              <TouchableOpacity onPress={() => toggleMastered(ch)} style={styles.checkbox}>
                {ch.mastered
                  ? <Ionicons name="checkmark-circle" size={26} color={subject.color} />
                  : <Ionicons name="ellipse-outline" size={26} color={colors.textMuted} />
                }
              </TouchableOpacity>
              <View style={{ flex: 1 }}>
                <Text style={[styles.chapterTitle, ch.mastered && styles.chapterTitleDone]}>
                  {ch.title}
                </Text>
                <Text style={styles.chapterHint}>Appuyez pour voir les leçons →</Text>
              </View>
              <TouchableOpacity onPress={() => handleDeleteChapter(ch.id)}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </TouchableOpacity>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} style={{ marginLeft: 4 }} />
            </Card>
          </TouchableOpacity>
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Chapter Modal */}
      <Modal visible={showChapterModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Nouveau chapitre</Text>
            <Input
              label="Titre du chapitre"
              value={newChapterTitle}
              onChangeText={setNewChapterTitle}
              placeholder="ex: Dérivées et intégrales"
              autoFocus
            />
            <View style={styles.modalBtns}>
              <Button label="Annuler" variant="ghost" onPress={() => { setShowChapterModal(false); setNewChapterTitle(''); }} style={{ flex: 1 }} />
              <Button label="Ajouter" onPress={handleAddChapter} style={{ flex: 1 }} />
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
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.md, paddingTop: spacing.lg, paddingBottom: spacing.md,
  },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  subjectBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 8 },
  subjectTitle: { fontSize: fontSize.lg, fontWeight: '700' },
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
  chapterRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  checkbox: { padding: 2 },
  chapterTitle: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '600' },
  chapterTitleDone: { color: colors.textMuted, textDecorationLine: 'line-through' },
  chapterHint: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: colors.bgModal, borderRadius: radius.xl, padding: spacing.lg, width: W - 40 },
  modalTitle: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '800', marginBottom: spacing.lg },
  modalBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
