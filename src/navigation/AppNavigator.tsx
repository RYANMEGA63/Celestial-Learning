import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import AveragesScreen from '../screens/averages/AveragesScreen';
import LibraryScreen from '../screens/library/LibraryScreen';
import SubjectDetailScreen from '../screens/library/SubjectDetailScreen';
import ChapterDetailScreen from '../screens/library/ChapterDetailScreen';
import LessonDetailScreen from '../screens/library/LessonDetailScreen';
import RemindersScreen from '../screens/reminders/RemindersScreen';
import { colors, fontSize, radius } from '../theme';

const Tab = createBottomTabNavigator();
const LibraryStack = createNativeStackNavigator();

function LibraryNavigator() {
  return (
    <LibraryStack.Navigator screenOptions={{ headerShown: false }}>
      <LibraryStack.Screen name="LibraryMain" component={LibraryScreen} />
      <LibraryStack.Screen name="SubjectDetail" component={SubjectDetailScreen} />
      <LibraryStack.Screen name="ChapterDetail" component={ChapterDetailScreen} />
      <LibraryStack.Screen name="LessonDetail" component={LessonDetailScreen} />
    </LibraryStack.Navigator>
  );
}


interface TabIconProps {
  name: string;
  color: string;
  size: number;
  badge?: number;
}

const TabIcon = ({ name, color, size, badge }: TabIconProps) => (
  <View style={{ position: 'relative' }}>
    <Ionicons name={name as any} size={size} color={color} />
    {badge && badge > 0 ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{badge > 9 ? '9+' : badge}</Text>
      </View>
    ) : null}
  </View>
);

interface AppNavigatorProps {
  imminentCount: number;
}

export default function AppNavigator({ imminentCount }: AppNavigatorProps) {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: styles.tabLabel,
          tabBarItemStyle: styles.tabItem,
        }}
      >
        <Tab.Screen
          name="Performances"
          component={AveragesScreen}
          options={{
            tabBarLabel: 'Moyennes',
            tabBarIcon: ({ color, size }) => (
              <TabIcon name="stats-chart" color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen
          name="Library"
          component={LibraryNavigator}
          options={{
            tabBarLabel: 'Matières',
            tabBarIcon: ({ color, size }) => (
              <TabIcon name="library" color={color} size={size} />
            ),
          }}
        />
        <Tab.Screen
          name="Reminders"
          component={RemindersScreen}
          options={{
            tabBarLabel: 'Agenda',
            tabBarIcon: ({ color, size }) => (
              <TabIcon name="calendar" color={color} size={size} badge={imminentCount} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.bgCard,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 70,
    paddingBottom: 10,
    paddingTop: 8,
  },
  tabLabel: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  tabItem: {
    gap: 2,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: colors.danger,
    borderRadius: radius.full,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800',
  },
});
