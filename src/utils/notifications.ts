import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const requestNotificationPermissions = async (): Promise<boolean> => {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
};

export const scheduleNotification = async (
  title: string,
  body: string,
  date: Date,
  repeatType: 'once' | 'daily' | 'weekly' = 'once'
): Promise<string> => {
  await requestNotificationPermissions();

  let trigger: Notifications.NotificationTriggerInput;

  if (repeatType === 'daily') {
    trigger = {
      hour: date.getHours(),
      minute: date.getMinutes(),
      repeats: true,
    } as any;
  } else if (repeatType === 'weekly') {
    trigger = {
      weekday: date.getDay() + 1,
      hour: date.getHours(),
      minute: date.getMinutes(),
      repeats: true,
    } as any;
  } else {
    trigger = { date };
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: true,
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger,
  });

  return id;
};

export const cancelNotification = async (notificationId: string) => {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
};

export const cancelAllNotifications = async () => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};
