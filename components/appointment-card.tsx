import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Appointment } from '@/lib/types';
import { cn } from '@/lib/utils';

interface AppointmentCardProps {
  appointment: Appointment;
  onPress: () => void;
}

export function AppointmentCard({ appointment, onPress }: AppointmentCardProps) {
  // Formater la date
  const [year, month, day] = appointment.date.split('-');
  const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const formattedDate = dateObj.toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  // Vérifier si le rendez-vous est passé
  const now = new Date();
  const appointmentDateTime = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const [hours, minutes] = appointment.time.split(':').map(Number);
  appointmentDateTime.setHours(hours, minutes);
  const isPast = appointmentDateTime < now;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View
        className={cn(
          'bg-surface rounded-lg p-4 mb-3 border border-border',
          isPast && 'opacity-60'
        )}
      >
        {/* En-tête: Nom et heure */}
        <View className="flex-row justify-between items-start mb-2">
          <Text className="text-lg font-semibold text-foreground flex-1 pr-2">
            {appointment.name}
          </Text>
          <Text className="text-sm font-medium text-primary">
            {appointment.time}
          </Text>
        </View>

        {/* Type de rendez-vous */}
        <Text className="text-sm text-muted mb-2">
          {appointment.type}
        </Text>

        {/* Date et lieu */}
        <View className="flex-row items-center mb-1">
          <Text className="text-xs text-muted mr-2">📅</Text>
          <Text className="text-sm text-muted">
            {formattedDate}
          </Text>
        </View>

        <View className="flex-row items-center">
          <Text className="text-xs text-muted mr-2">📍</Text>
          <Text className="text-sm text-muted flex-1">
            {appointment.location}
          </Text>
        </View>

        {/* Badge de statut */}
        {isPast && (
          <View className="mt-2 bg-muted/20 rounded px-2 py-1">
            <Text className="text-xs text-muted">Passé</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}
