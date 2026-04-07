import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  Platform,
  Modal,
  FlatList,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { AppointmentFormData, Appointment } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useState } from 'react';

interface AppointmentFormProps {
  initialData?: Appointment;
  onSubmit: (data: AppointmentFormData) => void;
  onCancel: () => void;
}

const APPOINTMENT_TYPES = [
  'Réunion',
  'Consultation',
  'Entretien',
  'Visite',
  'Appel',
  'Présentation',
  'Formation',
  'Autre',
];

export function AppointmentForm({ initialData, onSubmit, onCancel }: AppointmentFormProps) {
  const [formData, setFormData] = useState<AppointmentFormData>({
    name: initialData?.name || '',
    type: initialData?.type || '',
    phone: initialData?.phone || '',
    date: initialData?.date || new Date().toISOString().split('T')[0],
    time: initialData?.time || '10:00',
    location: initialData?.location || '',
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      const dateString = selectedDate.toISOString().split('T')[0];
      setFormData(prev => ({ ...prev, date: dateString }));
      if (errors.date) setErrors(prev => ({ ...prev, date: '' }));
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (selectedTime) {
      const hours = String(selectedTime.getHours()).padStart(2, '0');
      const minutes = String(selectedTime.getMinutes()).padStart(2, '0');
      setFormData(prev => ({ ...prev, time: `${hours}:${minutes}` }));
      if (errors.time) setErrors(prev => ({ ...prev, time: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Le nom est requis';
    if (!formData.type.trim()) newErrors.type = 'Le type est requis';
    if (!formData.date) newErrors.date = 'La date est requise';
    if (!formData.time) newErrors.time = 'L\'heure est requise';
    if (!formData.location.trim()) newErrors.location = 'Le lieu est requis';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const [dateObj] = useState(() => {
    const [year, month, day] = formData.date.split('-').map(Number);
    return new Date(year, month - 1, day);
  });

  const [timeObj] = useState(() => {
    const [hours, minutes] = formData.time.split(':').map(Number);
    const d = new Date();
    d.setHours(hours, minutes);
    return d;
  });

  return (
    <ScrollView className="flex-1 bg-background">
      <View className="p-6 gap-6">
        {/* Nom */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-2">
            Nom de la personne/entreprise
          </Text>
          <TextInput
            className={cn(
              'border rounded-xl px-4 py-3 text-foreground bg-surface',
              errors.name ? 'border-error border-2' : 'border-border'
            )}
            value={formData.name}
            onChangeText={text => {
              setFormData(prev => ({ ...prev, name: text }));
              if (errors.name) setErrors(prev => ({ ...prev, name: '' }));
            }}
          />
          {errors.name && (
            <Text className="text-error text-xs mt-1">{errors.name}</Text>
          )}
        </View>

        {/* Type de rendez-vous */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-2">
            Type de rendez-vous
          </Text>
          <Pressable
            onPress={() => setShowTypeModal(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View
              className={cn(
                'border rounded-xl px-4 py-3 bg-surface',
                errors.type ? 'border-error border-2' : 'border-border'
              )}
            >
              <Text className={formData.type ? 'text-foreground font-medium' : 'text-muted'}>
                {formData.type || 'Sélectionner un type'}
              </Text>
            </View>
          </Pressable>
          {errors.type && (
            <Text className="text-error text-xs mt-1">{errors.type}</Text>
          )}
        </View>

        {/* Modal pour sélectionner le type */}
        <Modal visible={showTypeModal} transparent animationType="slide">
          <View className="flex-1 bg-black/50 justify-end">
            <View className="bg-background rounded-t-3xl">
              <View className="p-4 border-b border-border flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-foreground">
                  Type de rendez-vous
                </Text>
                <Pressable onPress={() => setShowTypeModal(false)}>
                  <Text className="text-primary font-semibold">Fermer</Text>
                </Pressable>
              </View>
              <FlatList
                data={APPOINTMENT_TYPES}
                keyExtractor={item => item}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => {
                      setFormData(prev => ({ ...prev, type: item }));
                      setShowTypeModal(false);
                    }}
                    style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                  >
                    <View className="p-4 border-b border-border">
                      <Text className="text-foreground font-medium">{item}</Text>
                    </View>
                  </Pressable>
                )}
                scrollEnabled={false}
              />
            </View>
          </View>
        </Modal>

        {/* Numéro de téléphone */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-2">
            Numéro de téléphone
          </Text>
          <TextInput
            className="border border-border rounded-xl px-4 py-3 text-foreground bg-surface"
            keyboardType="phone-pad"
            value={formData.phone}
            onChangeText={text => setFormData(prev => ({ ...prev, phone: text }))}
          />
        </View>

        {/* Date */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-2">
            Date du rendez-vous
          </Text>
          <Pressable
            onPress={() => setShowDatePicker(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View
              className={cn(
                'border rounded-xl px-4 py-3 bg-surface',
                errors.date ? 'border-error border-2' : 'border-border'
              )}
            >
              <Text className="text-foreground font-medium">
                {new Date(formData.date).toLocaleDateString('fr-FR', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
            </View>
          </Pressable>
          {errors.date && (
            <Text className="text-error text-xs mt-1">{errors.date}</Text>
          )}
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={dateObj}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleDateChange}
            minimumDate={new Date()}
          />
        )}

        {/* Heure */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-2">
            Heure du rendez-vous
          </Text>
          <Pressable
            onPress={() => setShowTimePicker(true)}
            style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
          >
            <View
              className={cn(
                'border rounded-xl px-4 py-3 bg-surface',
                errors.time ? 'border-error border-2' : 'border-border'
              )}
            >
              <Text className="text-foreground font-medium">{formData.time}</Text>
            </View>
          </Pressable>
          {errors.time && (
            <Text className="text-error text-xs mt-1">{errors.time}</Text>
          )}
        </View>

        {showTimePicker && (
          <DateTimePicker
            value={timeObj}
            mode="time"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={handleTimeChange}
          />
        )}

        {/* Lieu */}
        <View>
          <Text className="text-sm font-semibold text-foreground mb-2">
            Lieu du rendez-vous
          </Text>
          <TextInput
            className={cn(
              'border rounded-xl px-4 py-3 text-foreground bg-surface',
              errors.location ? 'border-error border-2' : 'border-border'
            )}
            value={formData.location}
            onChangeText={text => {
              setFormData(prev => ({ ...prev, location: text }));
              if (errors.location) setErrors(prev => ({ ...prev, location: '' }));
            }}
          />
          {errors.location && (
            <Text className="text-error text-xs mt-1">{errors.location}</Text>
          )}
        </View>

        {/* Boutons */}
        <View className="gap-3 mt-4">
          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <View className="bg-primary rounded-xl py-4 items-center">
              <Text className="text-white font-semibold text-base">Enregistrer</Text>
            </View>
          </Pressable>

          <Pressable
            onPress={onCancel}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
          >
            <View className="bg-muted/20 rounded-xl py-4 items-center">
              <Text className="text-foreground font-semibold text-base">Annuler</Text>
            </View>
          </Pressable>
        </View>

        <View className="h-6" />
      </View>
    </ScrollView>
  );
}
