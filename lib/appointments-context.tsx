import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Appointment, NotificationSettings } from './types';

interface AppointmentsContextType {
  appointments: Appointment[];
  notificationSettings: NotificationSettings;
  addAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => Promise<void>;
  updateAppointment: (id: string, appointment: Omit<Appointment, 'id' | 'createdAt'>) => Promise<void>;
  deleteAppointment: (id: string) => Promise<void>;
  updateNotificationSettings: (settings: NotificationSettings) => Promise<void>;
  loadAppointments: () => Promise<void>;
}

const AppointmentsContext = createContext<AppointmentsContextType | undefined>(undefined);

const APPOINTMENTS_KEY = '@rdv_manager_appointments';
const NOTIFICATION_SETTINGS_KEY = '@rdv_manager_notification_settings';

const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  enabled: true,
  minutesBefore: 60,
};

export function AppointmentsProvider({ children }: { children: React.ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(
    DEFAULT_NOTIFICATION_SETTINGS
  );
  const [isLoaded, setIsLoaded] = useState(false);

  // Charger les rendez-vous et les paramètres au démarrage
  const loadAppointments = useCallback(async () => {
    try {
      const [appointmentsData, settingsData] = await Promise.all([
        AsyncStorage.getItem(APPOINTMENTS_KEY),
        AsyncStorage.getItem(NOTIFICATION_SETTINGS_KEY),
      ]);

      if (appointmentsData) {
        setAppointments(JSON.parse(appointmentsData));
      }

      if (settingsData) {
        setNotificationSettings(JSON.parse(settingsData));
      } else {
        // Sauvegarder les paramètres par défaut
        await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(DEFAULT_NOTIFICATION_SETTINGS));
      }
    } catch (error) {
      console.error('Erreur lors du chargement des rendez-vous:', error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Charger les données au montage
  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  // Programmer une notification pour un rendez-vous
  const scheduleNotification = useCallback(
    async (appointment: Appointment): Promise<string | undefined> => {
      if (!notificationSettings.enabled) return undefined;

      try {
        // Créer la date/heure du rendez-vous
        const [year, month, day] = appointment.date.split('-').map(Number);
        const [hours, minutes] = appointment.time.split(':').map(Number);

        const appointmentDateTime = new Date(year, month - 1, day, hours, minutes);

        // Calculer le moment du rappel
        const notificationTime = new Date(appointmentDateTime.getTime() - notificationSettings.minutesBefore * 60000);

        // Ne pas programmer de notification si elle est dans le passé
        if (notificationTime < new Date()) {
          return undefined;
        }

        const notificationId = await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Rappel de rendez-vous',
            body: `Rendez-vous avec ${appointment.name} dans ${notificationSettings.minutesBefore} minutes`,
            data: { appointmentId: appointment.id },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: notificationTime,
          },
        });

        return notificationId;
      } catch (error) {
        console.error('Erreur lors de la programmation de la notification:', error);
        return undefined;
      }
    },
    [notificationSettings]
  );

  // Ajouter un rendez-vous
  const addAppointment = useCallback(
    async (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
      try {
        const newAppointment: Appointment = {
          ...appointmentData,
          id: Date.now().toString(),
          createdAt: Date.now(),
        };

        // Programmer la notification
        const notificationId = await scheduleNotification(newAppointment);
        if (notificationId) {
          newAppointment.notificationId = notificationId;
        }

        const updatedAppointments = [...appointments, newAppointment];
        setAppointments(updatedAppointments);
        await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(updatedAppointments));
      } catch (error) {
        console.error('Erreur lors de l\'ajout du rendez-vous:', error);
        throw error;
      }
    },
    [appointments, scheduleNotification]
  );

  // Mettre à jour un rendez-vous
  const updateAppointment = useCallback(
    async (id: string, appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
      try {
        const existingAppointment = appointments.find(a => a.id === id);
        if (!existingAppointment) {
          throw new Error('Rendez-vous non trouvé');
        }

        // Annuler la notification précédente
        if (existingAppointment.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(existingAppointment.notificationId);
        }

        const updatedAppointment: Appointment = {
          ...appointmentData,
          id,
          createdAt: existingAppointment.createdAt,
        };

        // Programmer la nouvelle notification
        const notificationId = await scheduleNotification(updatedAppointment);
        if (notificationId) {
          updatedAppointment.notificationId = notificationId;
        }

        const updatedAppointments = appointments.map(a => (a.id === id ? updatedAppointment : a));
        setAppointments(updatedAppointments);
        await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(updatedAppointments));
      } catch (error) {
        console.error('Erreur lors de la mise à jour du rendez-vous:', error);
        throw error;
      }
    },
    [appointments, scheduleNotification]
  );

  // Supprimer un rendez-vous
  const deleteAppointment = useCallback(
    async (id: string) => {
      try {
        const appointment = appointments.find(a => a.id === id);
        if (appointment?.notificationId) {
          await Notifications.cancelScheduledNotificationAsync(appointment.notificationId);
        }

        const updatedAppointments = appointments.filter(a => a.id !== id);
        setAppointments(updatedAppointments);
        await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(updatedAppointments));
      } catch (error) {
        console.error('Erreur lors de la suppression du rendez-vous:', error);
        throw error;
      }
    },
    [appointments]
  );

  // Mettre à jour les paramètres de notification
  const updateNotificationSettings = useCallback(
    async (settings: NotificationSettings) => {
      try {
        setNotificationSettings(settings);
        await AsyncStorage.setItem(NOTIFICATION_SETTINGS_KEY, JSON.stringify(settings));

        // Reprogrammer toutes les notifications avec les nouveaux paramètres
        for (const appointment of appointments) {
          if (appointment.notificationId) {
            await Notifications.cancelScheduledNotificationAsync(appointment.notificationId);
          }

          const notificationId = await scheduleNotification(appointment);
          if (notificationId) {
            appointment.notificationId = notificationId;
          }
        }

        await AsyncStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
      } catch (error) {
        console.error('Erreur lors de la mise à jour des paramètres:', error);
        throw error;
      }
    },
    [appointments, scheduleNotification]
  );

  if (!isLoaded) {
    return null; // Ou un écran de chargement
  }

  return (
    <AppointmentsContext.Provider
      value={{
        appointments,
        notificationSettings,
        addAppointment,
        updateAppointment,
        deleteAppointment,
        updateNotificationSettings,
        loadAppointments,
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

export function useAppointments() {
  const context = useContext(AppointmentsContext);
  if (!context) {
    throw new Error('useAppointments doit être utilisé dans AppointmentsProvider');
  }
  return context;
}
