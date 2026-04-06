/**
 * Types pour l'application de gestion de rendez-vous
 */

export interface Appointment {
  id: string;
  name: string; // Nom de la personne ou entreprise
  type: string; // Type de rendez-vous (ex: Réunion, Consultation)
  phone: string; // Numéro de téléphone (optionnel)
  date: string; // Date au format ISO (YYYY-MM-DD)
  time: string; // Heure au format HH:mm
  location: string; // Lieu du rendez-vous
  createdAt: number; // Timestamp de création
  notificationId?: string; // ID de la notification programmée
}

export interface AppointmentFormData {
  name: string;
  type: string;
  phone: string;
  date: string;
  time: string;
  location: string;
}

export interface NotificationSettings {
  enabled: boolean;
  minutesBefore: number; // Nombre de minutes avant le rendez-vous (par défaut 60)
}
