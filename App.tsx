import React, { useState, useEffect } from 'react';
import { StatusBar, View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import { getDatabase } from './src/utils/database';
import { requestNotificationPermissions } from './src/utils/notifications';
import AppNavigator from './src/navigation/AppNavigator';
import { colors, fontSize } from './src/theme';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const isImminent = (iso: string) => {
  const diff = new Date(iso).getTime() - Date.now();
  return diff > 0 && diff < 24 * 60 * 60 * 1000;
};

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imminentCount, setImminentCount] = useState(0);

  useEffect(() => {
    const init = async () => {
      try {
        await getDatabase();
        try { await requestNotificationPermissions(); } catch {}
        try {
          const { getReminders } = await import('./src/utils/database');
          const reminders = await getReminders();
          const count = reminders.filter(r => !r.done && isImminent(r.date_time)).length;
          setImminentCount(count);
        } catch {}
      } catch (e: any) {
        setError(e?.message ?? 'Erreur de démarrage');
      } finally {
        setReady(true);
      }
    };
    init();
  }, []);

  if (!ready) {
    return (
      <View style={styles.loading}>
        <Text style={styles.appName}>✦ Celestial Learning</Text>
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 24 }} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loading}>
        <Text style={styles.appName}>✦ Celestial Learning</Text>
        <Text style={[styles.loadingText, { color: colors.danger, marginTop: 24 }]}>⚠️ {error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      <AppNavigator imminentCount={imminentCount} />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  appName: {
    color: colors.primaryLight,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    marginTop: 12,
  },
});
