import { View, Text, Pressable } from 'react-native';
import { Appointment } from '@/lib/types';

interface AppointmentCardProps {
  appointment: Appointment;
  onPress: () => void;
}

export function AppointmentCard({ appointment, onPress }: AppointmentCardProps) {
  const [year, month, day] = appointment.date.split('-').map(Number);
  const [hours, minutes] = appointment.time.split(':').map(Number);
  const appointmentTime = new Date(year, month - 1, day, hours, minutes);
  const now = new Date();
  const isPast = appointmentTime <= now;

  const formattedDate = new Date(appointment.date).toLocaleDateString('fr-FR', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View className="bg-surface rounded-2xl p-4 mb-3 border border-border">
        {/* En-tête avec nom et type */}
        <View className="flex-row justify-between items-start mb-3">
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground">
              {appointment.name}
            </Text>
            <Text className="text-sm text-muted mt-1">
              {appointment.type}
            </Text>
          </View>
          {isPast && (
            <View className="bg-muted/20 rounded-full px-2 py-1">
              <Text className="text-xs text-muted font-medium">Passé</Text>
            </View>
          )}
        </View>

        {/* Ligne de séparation */}
        <View className="h-px bg-border mb-3" />

        {/* Date, heure et lieu */}
        <View className="gap-2">
          <View className="flex-row items-center">
            <Text className="text-xs text-muted mr-2 font-medium">DATE</Text>
            <Text className="text-sm text-foreground font-medium">
              {formattedDate}
            </Text>
          </View>

          <View className="flex-row items-center">
            <Text className="text-xs text-muted mr-2 font-medium">HEURE</Text>
            <Text className="text-sm text-foreground font-medium">
              {appointment.time}
            </Text>
          </View>

          <View className="flex-row items-start">
            <Text className="text-xs text-muted mr-2 font-medium">LIEU</Text>
            <Text className="text-sm text-foreground font-medium flex-1">
              {appointment.location}
            </Text>
          </View>

          {appointment.phone && (
            <View className="flex-row items-center">
              <Text className="text-xs text-muted mr-2 font-medium">TEL</Text>
              <Text className="text-sm text-primary font-medium">
                {appointment.phone}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}
