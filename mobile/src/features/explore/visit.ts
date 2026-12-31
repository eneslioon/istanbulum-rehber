import * as Haptics from 'expo-haptics';
import { useApp } from '@/core/store';

/** Flips the visited state with light haptic feedback. */
export function toggleVisited(id: string) {
  const now = useApp.getState().toggleVisited(id);
  const h = now ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync();
  h.catch(() => {}); // Some devices have no haptics.
}
