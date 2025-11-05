import { useCallback } from 'react';
import { audioManager } from '@/react-app/utils/audioManager';

type NotificationType = 'success' | 'error' | 'warning' | 'info';

interface NotificationOptions {
  title: string;
  message?: string;
  type?: NotificationType;
  duration?: number;
  sound?: boolean;
}

export const useNotification = () => {
  const showNotification = useCallback((options: NotificationOptions) => {
    const {
      title,
      message,
      type = 'info',
      duration = 5000,
      sound = true
    } = options;

    // Play audio notification if enabled and supported
    if (sound && audioManager.isAudioEnabled()) {
      audioManager.playNotification(type);
    }

    // Show browser notification if permission granted
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const notification = new Notification(title, {
          body: message,
          icon: '/favicon.ico',
          tag: `notification-${Date.now()}`,
          requireInteraction: false,
        });

        // Auto-close notification
        setTimeout(() => {
          notification.close();
        }, duration);
      } catch (error) {
        console.log('Browser notification failed:', error);
      }
    }

    // Fallback to console notification
    const emoji = {
      success: '✅',
      error: '❌',
      warning: '⚠️',
      info: 'ℹ️'
    }[type];

    console.log(`${emoji} ${title}${message ? `: ${message}` : ''}`);
  }, []);

  const requestPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      } catch (error) {
        console.log('Notification permission request failed:', error);
        return false;
      }
    }
    return Notification.permission === 'granted';
  }, []);

  const isSupported = 'Notification' in window;
  const isEnabled = isSupported && Notification.permission === 'granted';
  const audioEnabled = audioManager.isAudioEnabled();

  return {
    showNotification,
    requestPermission,
    isSupported,
    isEnabled,
    audioEnabled,
  };
};

export default useNotification;
