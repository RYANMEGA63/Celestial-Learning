import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
  TextInput, TextInputProps, ViewStyle, TextStyle,
} from 'react-native';
import { colors, spacing, radius, fontSize, shadows } from '../theme';

// ─── Card ────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}
export const Card = ({ children, style, onPress }: CardProps) => {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
  if (onPress) return <TouchableOpacity onPress={onPress} activeOpacity={0.8}>{content}</TouchableOpacity>;
  return content;
};

// ─── Button ──────────────────────────────────────────────
interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
}
export const Button = ({ label, onPress, variant = 'primary', loading, disabled, style, icon }: ButtonProps) => {
  const btnStyle = [
    styles.btn,
    variant === 'secondary' && styles.btnSecondary,
    variant === 'danger' && styles.btnDanger,
    variant === 'ghost' && styles.btnGhost,
    (disabled || loading) && styles.btnDisabled,
    style,
  ];
  return (
    <TouchableOpacity style={btnStyle} onPress={onPress} disabled={disabled || loading} activeOpacity={0.8}>
      {loading
        ? <ActivityIndicator color={colors.textPrimary} size="small" />
        : <>
            {icon && <View style={{ marginRight: 6 }}>{icon}</View>}
            <Text style={[styles.btnText, variant === 'ghost' && styles.btnGhostText]}>{label}</Text>
          </>
      }
    </TouchableOpacity>
  );
};

// ─── Input ───────────────────────────────────────────────
interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: ViewStyle;
}
export const Input = ({ label, error, containerStyle, style, ...props }: InputProps) => (
  <View style={[{ marginBottom: spacing.md }, containerStyle]}>
    {label && <Text style={styles.inputLabel}>{label}</Text>}
    <TextInput
      style={[styles.input, error && styles.inputError, style as TextStyle]}
      placeholderTextColor={colors.textMuted}
      {...props}
    />
    {error && <Text style={styles.errorText}>{error}</Text>}
  </View>
);

// ─── Badge ───────────────────────────────────────────────
interface BadgeProps { label: string; color?: string; }
export const Badge = ({ label, color = colors.primary }: BadgeProps) => (
  <View style={[styles.badge, { backgroundColor: color + '33' }]}>
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

// ─── SectionHeader ───────────────────────────────────────
interface SectionHeaderProps { title: string; action?: React.ReactNode; }
export const SectionHeader = ({ title, action }: SectionHeaderProps) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action}
  </View>
);

// ─── EmptyState ──────────────────────────────────────────
interface EmptyStateProps { icon: React.ReactNode; message: string; subMessage?: string; }
export const EmptyState = ({ icon, message, subMessage }: EmptyStateProps) => (
  <View style={styles.emptyState}>
    {icon}
    <Text style={styles.emptyStateText}>{message}</Text>
    {subMessage && <Text style={styles.emptyStateSubText}>{subMessage}</Text>}
  </View>
);

// ─── GradePill ───────────────────────────────────────────
interface GradePillProps { value: number; base: number; size?: 'sm' | 'md' | 'lg'; }
export const GradePill = ({ value, base, size = 'md' }: GradePillProps) => {
  const pct = value / base;
  const color = pct >= 0.8 ? colors.success : pct >= 0.6 ? colors.warning : pct >= 0.4 ? '#f97316' : colors.danger;
  const normalized = (value / base * 20).toFixed(2);
  const sz = size === 'sm' ? 12 : size === 'lg' ? 20 : 15;
  return (
    <View style={[styles.gradePill, { backgroundColor: color + '22', borderColor: color + '55' }]}>
      <Text style={[styles.gradePillText, { color, fontSize: sz }]}>{normalized}/20</Text>
    </View>
  );
};

// ─── ProgressBar ─────────────────────────────────────────
interface ProgressBarProps { progress: number; color?: string; height?: number; }
export const ProgressBar = ({ progress, color = colors.primary, height = 6 }: ProgressBarProps) => (
  <View style={[styles.progressTrack, { height }]}>
    <View style={[styles.progressFill, { width: `${Math.min(100, progress * 100)}%`, backgroundColor: color, height }]} />
  </View>
);

// ─── Divider ─────────────────────────────────────────────
export const Divider = ({ style }: { style?: ViewStyle }) => (
  <View style={[styles.divider, style]} />
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondary: {
    backgroundColor: colors.border,
  },
  btnDanger: {
    backgroundColor: colors.danger,
  },
  btnGhost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: fontSize.md,
  },
  btnGhostText: {
    color: colors.textSecondary,
  },
  inputLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
    fontWeight: '600',
  },
  input: {
    backgroundColor: colors.bgInput,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    color: colors.textPrimary,
    fontSize: fontSize.md,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    color: colors.danger,
    fontSize: fontSize.xs,
    marginTop: spacing.xs,
  },
  badge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
  },
  emptyStateText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyStateSubText: {
    color: colors.textMuted,
    fontSize: fontSize.sm,
    textAlign: 'center',
    maxWidth: 260,
  },
  gradePill: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderWidth: 1,
  },
  gradePillText: {
    fontWeight: '700',
  },
  progressTrack: {
    backgroundColor: colors.border,
    borderRadius: radius.full,
    overflow: 'hidden',
    width: '100%',
  },
  progressFill: {
    borderRadius: radius.full,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.sm,
  },
});
