import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, Alert, TextInput, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { getSubjects, insertSubject, updateSubject, deleteSubject, Subject } from '../../utils/database';
import { Card, Button, Input, SectionHeader, EmptyState, ProgressBar, Divider } from '../../components/UI';
import { colors, spacing, radius, fontSize } from '../../theme';

const SUBJECT_ICONS = [
  'book', 'flask', 'calculator', 'earth', 'code-slash', 'musical-notes',
  'brush', 'body', 'planet', 'language', 'library', 'hardware-chip',
  'leaf', 'stats-chart', 'telescope', 'color-palette',
];

const SUBJECT_COLORS = [
  '#7c3aed', '#06b6d4', '#10b981', '#f59e0b',
  '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6',
  '#f97316', '#6366f1', '#84cc16', '#0ea5e9',
];

export default function LibraryScreen() {
  const navigation = useNavigation<any>();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [form, setForm] = useState({
    name: '', color: SUBJECT_COLORS[0], icon: SUBJECT_ICONS[0], coefficient: '1',
  });

  const load = useCallback(async () => {
    const data = await getSubjects();
    setSubjects(data);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const filtered = subjects.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => {
    setEditingSubject(null);
    setForm({ name: '', color: SUBJECT_COLORS[0], icon: SUBJECT_ICONS[0], coefficient: '1' });
    setShowModal(true);
  };

  const openEdit = (s: Subject) => {
    setEditingSubject(s);
    setForm({ name: s.name, color: s.color, icon: s.icon, coefficient: String(s.coefficient) });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      Alert.alert('Erreur', 'Le nom de la matière est requis.');
      return;
    }
    const payload = {
      name: form.name.trim(),
      color: form.color,
      icon: form.icon,
      coefficient: parseFloat(form.coefficient) || 1,
    };
    if (editingSubject) {
      await updateSubject({ ...editingSubject, ...payload });
    } else {
      await insertSubject(payload);
    }
    setShowModal(false);
    await load();
  };

  const handleDelete = (s: Subject) => {
    Alert.alert('Supprimer', `Supprimer "${s.name}" et toutes ses données ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteSubject(s.id); await load(); } },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Mes Matières</Text>
            <Text style={styles.headerSub}>{subjects.length} matière{subjects.length !== 1 ? 's' : ''}</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={openAdd}>
            <Ionicons name="add" size={26} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchRow}>
          <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Rechercher une matière..."
            placeholderTextColor={colors.textMuted}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>

        {/* Subject list */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="library-outline" size={48} color={colors.textMuted} />}
            message="Aucune matière"
            subMessage="Appuyez sur + pour créer votre première matière"
          />
        ) : (
          filtered.map(s => (
            <TouchableOpacity
              key={s.id}
              onPress={() => navigation.navigate('SubjectDetail', { subject: s })}
              activeOpacity={0.85}
            >
              <Card style={styles.subjectCard}>
                <View style={[styles.iconBox, { backgroundColor: s.color + '22' }]}>
                  <Ionicons name={s.icon as any} size={26} color={s.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.subjectName}>{s.name}</Text>
                  <Text style={styles.subjectCoef}>Coefficient : {s.coefficient}</Text>
                </View>
                <View style={styles.subjectActions}>
                  <TouchableOpacity onPress={() => openEdit(s)} style={styles.actionBtn}>
                    <Ionicons name="pencil-outline" size={18} color={colors.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(s)} style={styles.actionBtn}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                  </TouchableOpacity>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Card>
            </TouchableOpacity>
          ))
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {editingSubject ? 'Modifier la matière' : 'Nouvelle matière'}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Input
                label="Nom de la matière *"
                value={form.name}
                onChangeText={v => setForm(f => ({ ...f, name: v }))}
                placeholder="ex: Mathématiques"
                autoFocus={!editingSubject}
              />
              <Input
                label="Coefficient"
                value={form.coefficient}
                onChangeText={v => setForm(f => ({ ...f, coefficient: v }))}
                keyboardType="decimal-pad"
                placeholder="1"
              />

              {/* Color picker */}
              <Text style={styles.pickerLabel}>Couleur</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.colorRow}>
                {SUBJECT_COLORS.map(c => (
                  <TouchableOpacity
                    key={c}
                    style={[styles.colorDot, { backgroundColor: c }, form.color === c && styles.colorDotActive]}
                    onPress={() => setForm(f => ({ ...f, color: c }))}
                  >
                    {form.color === c && <Ionicons name="checkmark" size={14} color="#fff" />}
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Icon picker */}
              <Text style={styles.pickerLabel}>Icône</Text>
              <View style={styles.iconGrid}>
                {SUBJECT_ICONS.map(ic => (
                  <TouchableOpacity
                    key={ic}
                    style={[styles.iconPickerBtn, form.icon === ic && { backgroundColor: form.color + '33', borderColor: form.color }]}
                    onPress={() => setForm(f => ({ ...f, icon: ic }))}
                  >
                    <Ionicons name={ic as any} size={22} color={form.icon === ic ? form.color : colors.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalBtns}>
                <Button label="Annuler" variant="ghost" onPress={() => setShowModal(false)} style={{ flex: 1 }} />
                <Button label={editingSubject ? 'Enregistrer' : 'Créer'} onPress={handleSave} style={{ flex: 1 }} />
              </View>
              <View style={{ height: 40 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  scroll: { paddingHorizontal: spacing.md, paddingTop: spacing.lg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: spacing.lg,
  },
  headerTitle: { color: colors.textPrimary, fontSize: fontSize.xxl, fontWeight: '800' },
  headerSub: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 2 },
  addButton: {
    backgroundColor: colors.primary, width: 46, height: 46,
    borderRadius: radius.full, alignItems: 'center', justifyContent: 'center',
  },
  searchRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.bgInput,
    borderRadius: radius.md, paddingHorizontal: spacing.md, marginBottom: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  searchIcon: { marginRight: spacing.sm },
  searchInput: { flex: 1, color: colors.textPrimary, fontSize: fontSize.md, paddingVertical: 12 },
  subjectCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  iconBox: { width: 46, height: 46, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  subjectName: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '700' },
  subjectCoef: { color: colors.textMuted, fontSize: fontSize.xs, marginTop: 2 },
  subjectActions: { flexDirection: 'row', gap: spacing.xs },
  actionBtn: { padding: spacing.xs },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.bgModal, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing.lg, maxHeight: '90%',
  },
  modalHandle: {
    width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border,
    alignSelf: 'center', marginBottom: spacing.md,
  },
  modalTitle: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '800', marginBottom: spacing.lg },
  modalBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  pickerLabel: { color: colors.textSecondary, fontSize: fontSize.sm, fontWeight: '600', marginBottom: spacing.sm },
  colorRow: { marginBottom: spacing.lg },
  colorDot: {
    width: 36, height: 36, borderRadius: 18, marginRight: spacing.sm,
    alignItems: 'center', justifyContent: 'center',
  },
  colorDotActive: { borderWidth: 3, borderColor: '#fff' },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  iconPickerBtn: {
    width: 46, height: 46, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.bgInput, borderWidth: 1, borderColor: colors.border,
  },
});
