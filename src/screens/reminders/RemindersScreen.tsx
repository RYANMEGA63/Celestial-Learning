import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, Alert, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import {
  getReminders, insertReminder, updateReminderDone, deleteReminder,
  getSubjects, Reminder, Subject,
} from '../../utils/database';
import { Card, Button, Input, SectionHeader, EmptyState } from '../../components/UI';
import { colors, spacing, radius, fontSize } from '../../theme';

// Helper to normalize dates to midnight local time for fair comparison
const normalizeDate = (dateParam: string | Date) => {
  const d = new Date(dateParam);
  d.setHours(0, 0, 0, 0);
  return d;
};

// Return a user-friendly string to describe days remaining
const getDaysRemainingText = (dateString: string) => {
  const today = normalizeDate(new Date());
  const targetDate = normalizeDate(dateString);
  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return { text: "Aujourd'hui", color: colors.warning, isLate: false };
  if (diffDays === 1) return { text: "Demain", color: colors.info, isLate: false };
  if (diffDays < 0) return { text: `En retard (${Math.abs(diffDays)}j)`, color: colors.danger, isLate: true };
  if (diffDays <= 7) return { text: `Dans ${diffDays} jours`, color: colors.success, isLate: false };
  
  // Format standard pour plus loin: "14 avr."
  return { 
    text: targetDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }), 
    color: colors.textMuted, 
    isLate: false 
  };
};

const formatHeaderDate = (dateString: string) => {
  const d = new Date(dateString);
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
};

export default function RemindersScreen() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showDone, setShowDone] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  
  const [form, setForm] = useState({
    title: '',
    description: '',
    subject_id: '',
    subject_name: '',
    date: new Date().toISOString().slice(0, 10),
  });

  const load = useCallback(async () => {
    const [r, s] = await Promise.all([getReminders(), getSubjects()]);
    // Sort all reminders by date ascending
    r.sort((a, b) => new Date(a.date_time).getTime() - new Date(b.date_time).getTime());
    setReminders(r);
    setSubjects(s);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  // ─── Séparation des données ──────────────────────────────────────────
  
  const pending = reminders.filter(r => !r.done);
  const done = reminders.filter(r => r.done);

  // Group done items by their target date
  const doneGroupedByDate = done.reduce((acc, r) => {
    const dStr = r.date_time.slice(0, 10);
    if (!acc[dStr]) acc[dStr] = [];
    acc[dStr].push(r);
    return acc;
  }, {} as Record<string, Reminder[]>);

  // Sort groups by date descending (most recent first in history)
  const sortedDoneDates = Object.keys(doneGroupedByDate).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  // Count items naturally late or due today
  const urgentCount = pending.filter(r => {
    const d = normalizeDate(r.date_time);
    const today = normalizeDate(new Date());
    return d <= today;
  }).length;

  // ─── Actions ─────────────────────────────────────────────────────────

  const handleAdd = async () => {
    if (!form.title.trim()) {
      Alert.alert('Erreur', 'Le titre est requis.');
      return;
    }
    
    // We store the target date with a default time (12:00) so JS Date parsing doesn't shift days across timezones.
    const dateTime = `${form.date}T12:00:00`;

    await insertReminder({
      title: form.title.trim(),
      description: form.description.trim() || undefined,
      subject_id: form.subject_id ? parseInt(form.subject_id) : undefined,
      subject_name: form.subject_name || undefined,
      date_time: dateTime,
      repeat_type: 'once',
      priority: 'normal',
      done: 0,
    });

    setShowModal(false);
    setForm({
      title: '', description: '', subject_id: '', subject_name: '',
      date: new Date().toISOString().slice(0, 10),
    });
    await load();
  };

  const handleToggleDone = async (r: Reminder) => {
    await updateReminderDone(r.id, !r.done);
    await load();
  };

  const handleDelete = (id: number, title: string) => {
    Alert.alert('Supprimer', `Supprimer la tâche "${title}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: async () => { await deleteReminder(id); await load(); } },
    ]);
  };

  // ─── UI Composants ─────────────────────────────────────────────────────

  const TaskCard = ({ item }: { item: Reminder }) => {
    const subj = subjects.find(s => s.id === item.subject_id);
    const timeInfo = getDaysRemainingText(item.date_time);

    return (
      <Card style={[styles.taskCard, item.done && styles.taskCardDone]}>
        <TouchableOpacity onPress={() => handleToggleDone(item)} style={styles.doneCheck}>
          {item.done
            ? <Ionicons name="checkmark-circle" size={28} color={colors.success} />
            : <Ionicons name="radio-button-off" size={28} color={item.done ? colors.textMuted : timeInfo.color} />
          }
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <View style={styles.taskHeader}>
            <Text style={[styles.taskTitle, item.done && styles.strikethrough]}>
              {item.title}
            </Text>
          </View>
          {item.description ? (
            <Text style={styles.taskDesc} numberOfLines={2}>{item.description}</Text>
          ) : null}
          
          <View style={styles.taskMeta}>
            {/* Matière Tag */}
            {subj && (
              <View style={[styles.badge, { backgroundColor: subj.color + '22' }]}>
                <View style={[styles.badgeDot, { backgroundColor: subj.color }]} />
                <Text style={[styles.badgeText, { color: subj.color }]}>{subj.name}</Text>
              </View>
            )}

            {/* Time Tag */}
            {!item.done && (
              <View style={[styles.timeBadge, { backgroundColor: timeInfo.color + '22' }]}>
                <Ionicons 
                  name={timeInfo.isLate ? 'alert-circle' : 'time'} 
                  size={12} 
                  color={timeInfo.color} 
                />
                <Text style={[styles.timeBadgeText, { color: timeInfo.color }]}>
                  {timeInfo.text}
                </Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity onPress={() => handleDelete(item.id, item.title)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color={colors.danger} />
        </TouchableOpacity>
      </Card>
    );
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
            <View style={styles.titleRow}>
              <Text style={styles.headerTitle}>Devoirs</Text>
              {urgentCount > 0 && (
                <View style={styles.urgentBadge}>
                  <Text style={styles.urgentBadgeText}>{urgentCount}</Text>
                </View>
              )}
            </View>
            <Text style={styles.headerSub}>{pending.length} tâche{pending.length !== 1 ? 's' : ''} en cours</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setShowModal(true)}>
            <Ionicons name="add" size={26} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {/* Tâches à faire */}
        {pending.length === 0 ? (
          <EmptyState
            icon={<Ionicons name="school-outline" size={48} color={colors.textMuted} />}
            message="Aucun devoir"
            subMessage="Vous n'avez aucune tâche en attente !"
          />
        ) : (
          pending.map(r => <TaskCard key={r.id} item={r} />)
        )}

        {/* Historique Terminés */}
        {done.length > 0 && (
          <View style={styles.historySection}>
            <TouchableOpacity
              style={styles.doneToggle}
              onPress={() => setShowDone(!showDone)}
            >
              <Text style={styles.doneToggleText}>
                {showDone ? '▾' : '▸'} Historique ({done.length})
              </Text>
            </TouchableOpacity>

            {showDone && sortedDoneDates.map(dateStr => (
              <View key={dateStr} style={styles.dateGroup}>
                <View style={styles.dateGroupHeader}>
                  <View style={styles.dateGroupLine} />
                  <Text style={styles.dateGroupTitle}>{formatHeaderDate(dateStr)}</Text>
                  <View style={styles.dateGroupLine} />
                </View>
                {doneGroupedByDate[dateStr].map(r => (
                  <TaskCard key={r.id} item={r} />
                ))}
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Task Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Nouveau devoir</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              
              <Input 
                label="Titre *" 
                value={form.title} 
                onChangeText={v => setForm(f => ({ ...f, title: v }))} 
                placeholder="ex: Exercices pages 24-25" 
                autoFocus 
              />
              
              <Input
                label="Détails"
                value={form.description}
                onChangeText={v => setForm(f => ({ ...f, description: v }))}
                placeholder="Numéros des exercices..."
                multiline
                style={{ minHeight: 60 }}
              />

              <Input
                label="Date pour le rendu *"
                value={form.date}
                onChangeText={v => setForm(f => ({ ...f, date: v }))}
                placeholder="YYYY-MM-DD"
                keyboardType="numeric"
                containerStyle={{ marginBottom: spacing.md }}
              />

              {/* Subject */}
              <Text style={styles.pickerLabel}>Matière (optionnel)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
                <TouchableOpacity
                  style={[styles.chip, !form.subject_id && styles.chipActive]}
                  onPress={() => setForm(f => ({ ...f, subject_id: '', subject_name: '' }))}
                >
                  <Text style={[styles.chipText, !form.subject_id && styles.chipActiveText]}>Général</Text>
                </TouchableOpacity>
                {subjects.map(s => (
                  <TouchableOpacity
                    key={s.id}
                    style={[styles.chip, { borderColor: s.color }, form.subject_id === String(s.id) && { backgroundColor: s.color }]}
                    onPress={() => setForm(f => ({ ...f, subject_id: String(s.id), subject_name: s.name }))}
                  >
                    <Text style={[styles.chipText, form.subject_id === String(s.id) && { color: '#fff' }]}>{s.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <View style={styles.modalBtns}>
                <Button label="Annuler" variant="ghost" onPress={() => setShowModal(false)} style={{ flex: 1 }} />
                <Button label="Ajouter" onPress={handleAdd} style={{ flex: 1 }} />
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
    marginBottom: spacing.xl,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  headerTitle: { color: colors.textPrimary, fontSize: fontSize.xxl, fontWeight: '800' },
  headerSub: { color: colors.textSecondary, fontSize: fontSize.sm, marginTop: 2 },
  addButton: {
    backgroundColor: colors.primary, width: 46, height: 46,
    borderRadius: radius.full, alignItems: 'center', justifyContent: 'center',
  },
  urgentBadge: {
    backgroundColor: colors.danger, borderRadius: radius.full,
    minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 5,
  },
  urgentBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800' },
  
  taskCard: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, marginBottom: spacing.md, paddingVertical: spacing.md },
  taskCardDone: { opacity: 0.55 },
  doneCheck: { paddingTop: 2 },
  taskHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: 4 },
  taskTitle: { color: colors.textPrimary, fontSize: fontSize.md, fontWeight: '700', flex: 1 },
  strikethrough: { textDecorationLine: 'line-through', color: colors.textMuted },
  taskDesc: { color: colors.textSecondary, fontSize: fontSize.sm, marginBottom: spacing.sm },
  
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 11, fontWeight: '600' },
  
  timeBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
  timeBadgeText: { fontSize: 11, fontWeight: '700' },

  deleteBtn: { padding: spacing.xs, marginTop: 2 },
  
  historySection: { marginTop: spacing.xl },
  doneToggle: { paddingVertical: spacing.md, alignItems: 'center', backgroundColor: colors.bgCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  doneToggleText: { color: colors.textSecondary, fontSize: fontSize.md, fontWeight: '600' },
  
  dateGroup: { marginTop: spacing.lg },
  dateGroupHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.sm },
  dateGroupLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dateGroupTitle: { color: colors.textMuted, fontSize: fontSize.xs, fontWeight: '700', textTransform: 'capitalize' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: colors.bgModal, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: spacing.lg, maxHeight: '92%',
  },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: spacing.md },
  modalTitle: { color: colors.textPrimary, fontSize: fontSize.xl, fontWeight: '800', marginBottom: spacing.lg },
  modalBtns: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  pickerLabel: { color: colors.textSecondary, fontSize: fontSize.sm, fontWeight: '600', marginBottom: spacing.sm },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 8, marginRight: spacing.sm },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: fontSize.sm },
  chipActiveText: { color: '#fff', fontWeight: '700' },
});
