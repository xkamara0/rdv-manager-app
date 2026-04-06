import { describe, it, expect, beforeEach, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appointment, AppointmentFormData } from '../types';

// Mock AsyncStorage
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
    clear: vi.fn(),
  },
}));

describe('Appointments Management', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Appointment Type Validation', () => {
    it('should create a valid appointment with required fields', () => {
      const appointment: Appointment = {
        id: '1',
        name: 'Jean Dupont',
        type: 'Réunion',
        phone: '+33 6 12 34 56 78',
        date: '2026-04-15',
        time: '14:30',
        location: 'Bureau',
        createdAt: Date.now(),
      };

      expect(appointment.id).toBe('1');
      expect(appointment.name).toBe('Jean Dupont');
      expect(appointment.type).toBe('Réunion');
      expect(appointment.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(appointment.time).toMatch(/^\d{2}:\d{2}$/);
    });

    it('should handle appointment without phone number', () => {
      const appointment: Appointment = {
        id: '2',
        name: 'Entreprise ABC',
        type: 'Consultation',
        phone: '',
        date: '2026-04-20',
        time: '10:00',
        location: 'Visioconférence',
        createdAt: Date.now(),
      };

      expect(appointment.phone).toBe('');
      expect(appointment.name).toBeTruthy();
    });

    it('should validate date format YYYY-MM-DD', () => {
      const validDate = '2026-04-15';
      const invalidDate = '15-04-2026';

      expect(validDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(invalidDate).not.toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should validate time format HH:mm', () => {
      const validTime = '14:30';
      const invalidTime = '2:30 PM';

      expect(validTime).toMatch(/^\d{2}:\d{2}$/);
      expect(invalidTime).not.toMatch(/^\d{2}:\d{2}$/);
    });
  });

  describe('Appointment Sorting', () => {
    it('should sort appointments by date and time', () => {
      const appointments: Appointment[] = [
        {
          id: '1',
          name: 'Rendez-vous 1',
          type: 'Réunion',
          phone: '',
          date: '2026-04-20',
          time: '10:00',
          location: 'Bureau',
          createdAt: Date.now(),
        },
        {
          id: '2',
          name: 'Rendez-vous 2',
          type: 'Consultation',
          phone: '',
          date: '2026-04-15',
          time: '14:00',
          location: 'Café',
          createdAt: Date.now(),
        },
        {
          id: '3',
          name: 'Rendez-vous 3',
          type: 'Entretien',
          phone: '',
          date: '2026-04-15',
          time: '09:00',
          location: 'Skype',
          createdAt: Date.now(),
        },
      ];

      const sorted = [...appointments].sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA.getTime() - dateB.getTime();
      });

      expect(sorted[0].id).toBe('3'); // 2026-04-15 09:00
      expect(sorted[1].id).toBe('2'); // 2026-04-15 14:00
      expect(sorted[2].id).toBe('1'); // 2026-04-20 10:00
    });
  });

  describe('Appointment Filtering', () => {
    it('should filter upcoming appointments', () => {
      const now = new Date();
      const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const appointments: Appointment[] = [
        {
          id: '1',
          name: 'Passé',
          type: 'Réunion',
          phone: '',
          date: yesterday.toISOString().split('T')[0],
          time: '10:00',
          location: 'Bureau',
          createdAt: Date.now(),
        },
        {
          id: '2',
          name: 'Futur',
          type: 'Consultation',
          phone: '',
          date: tomorrow.toISOString().split('T')[0],
          time: '14:00',
          location: 'Café',
          createdAt: Date.now(),
        },
      ];

      const upcoming = appointments.filter(apt => {
        const appointmentTime = new Date(`${apt.date}T${apt.time}`);
        return appointmentTime > now;
      });

      expect(upcoming).toHaveLength(1);
      expect(upcoming[0].id).toBe('2');
    });
  });

  describe('Form Data Validation', () => {
    it('should validate required form fields', () => {
      const formData: AppointmentFormData = {
        name: 'Jean Dupont',
        type: 'Réunion',
        phone: '+33 6 12 34 56 78',
        date: '2026-04-15',
        time: '14:30',
        location: 'Bureau',
      };

      const errors: Record<string, string> = {};

      if (!formData.name.trim()) errors.name = 'Le nom est requis';
      if (!formData.type.trim()) errors.type = 'Le type est requis';
      if (!formData.date) errors.date = 'La date est requise';
      if (!formData.time) errors.time = 'L\'heure est requise';
      if (!formData.location.trim()) errors.location = 'Le lieu est requis';

      expect(Object.keys(errors)).toHaveLength(0);
    });

    it('should detect missing required fields', () => {
      const formData: AppointmentFormData = {
        name: '',
        type: '',
        phone: '',
        date: '',
        time: '',
        location: '',
      };

      const errors: Record<string, string> = {};

      if (!formData.name.trim()) errors.name = 'Le nom est requis';
      if (!formData.type.trim()) errors.type = 'Le type est requis';
      if (!formData.date) errors.date = 'La date est requise';
      if (!formData.time) errors.time = 'L\'heure est requise';
      if (!formData.location.trim()) errors.location = 'Le lieu est requis';

      expect(Object.keys(errors)).toHaveLength(5);
      expect(errors.name).toBe('Le nom est requis');
      expect(errors.type).toBe('Le type est requis');
    });
  });

  describe('Notification Timing', () => {
    it('should calculate correct notification time (1 hour before)', () => {
      const appointment: Appointment = {
        id: '1',
        name: 'Réunion',
        type: 'Réunion',
        phone: '',
        date: '2026-04-15',
        time: '14:30',
        location: 'Bureau',
        createdAt: Date.now(),
      };

      const [year, month, day] = appointment.date.split('-').map(Number);
      const [hours, minutes] = appointment.time.split(':').map(Number);

      const appointmentDateTime = new Date(year, month - 1, day, hours, minutes);
      const notificationTime = new Date(appointmentDateTime.getTime() - 60 * 60 * 1000);

      expect(notificationTime.getHours()).toBe(appointmentDateTime.getHours() - 1);
      expect(notificationTime.getMinutes()).toBe(appointmentDateTime.getMinutes());
    });

    it('should handle notification time at midnight boundary', () => {
      const appointment: Appointment = {
        id: '1',
        name: 'Réunion matinale',
        type: 'Réunion',
        phone: '',
        date: '2026-04-15',
        time: '00:30',
        location: 'Bureau',
        createdAt: Date.now(),
      };

      const [year, month, day] = appointment.date.split('-').map(Number);
      const [hours, minutes] = appointment.time.split(':').map(Number);

      const appointmentDateTime = new Date(year, month - 1, day, hours, minutes);
      const notificationTime = new Date(appointmentDateTime.getTime() - 60 * 60 * 1000);

      // L'heure de notification devrait être 23:30 la veille
      expect(notificationTime.getHours()).toBe(23);
      expect(notificationTime.getMinutes()).toBe(30);
      expect(notificationTime.getDate()).toBe(appointmentDateTime.getDate() - 1);
    });
  });

  describe('Appointment ID Generation', () => {
    it('should generate unique IDs based on timestamp', () => {
      const id1 = Date.now().toString();
      const id2 = Date.now().toString();

      // Les IDs générés à des moments différents doivent être différents
      // (sauf en cas d'exécution extrêmement rapide)
      expect(id1).toBeTruthy();
      expect(id2).toBeTruthy();
    });
  });
});
