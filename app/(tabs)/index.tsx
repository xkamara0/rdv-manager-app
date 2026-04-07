import { ScrollView, Text, View, Pressable, FlatList, Modal } from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { ScreenContainer } from '@/components/screen-container';
import { AppointmentCard } from '@/components/appointment-card';
import { AppointmentForm } from '@/components/appointment-form';
import { useAppointments } from '@/lib/appointments-context';
import { AppointmentFormData, Appointment } from '@/lib/types';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';

export default function HomeScreen() {
  const { appointments, addAppointment, updateAppointment, deleteAppointment } = useAppointments();
  const [showForm, setShowForm] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  // Trier les rendez-vous par date et heure
  const sortedAppointments = [...appointments].sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateA.getTime() - dateB.getTime();
  });

  // Séparer les rendez-vous à venir et passés
  const now = new Date();
  const upcomingAppointments = sortedAppointments.filter(apt => {
    const [year, month, day] = apt.date.split('-').map(Number);
    const [hours, minutes] = apt.time.split(':').map(Number);
    const appointmentTime = new Date(year, month - 1, day, hours, minutes);
    return appointmentTime > now;
  });

  const pastAppointments = sortedAppointments.filter(apt => {
    const [year, month, day] = apt.date.split('-').map(Number);
    const [hours, minutes] = apt.time.split(':').map(Number);
    const appointmentTime = new Date(year, month - 1, day, hours, minutes);
    return appointmentTime <= now;
  });

  const handleAddAppointment = async (formData: AppointmentFormData) => {
    try {
      await addAppointment(formData);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowForm(false);
    } catch (error) {
      console.error('Erreur lors de l\'ajout:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleUpdateAppointment = async (formData: AppointmentFormData) => {
    if (!selectedAppointment) return;
    try {
      await updateAppointment(selectedAppointment.id, formData);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowForm(false);
      setShowDetail(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleDeleteAppointment = async () => {
    if (!selectedAppointment) return;
    try {
      await deleteAppointment(selectedAppointment.id);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowDetail(false);
      setSelectedAppointment(null);
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleTestNotification = async () => {
    if (!selectedAppointment) return;
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Test - Rendez-vous',
          body: `Rendez-vous avec ${selectedAppointment.name} - ${selectedAppointment.location}`,
          data: { appointmentId: selectedAppointment.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 2,
        }
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Erreur lors du test de notification:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleCardPress = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setShowDetail(true);
  };

  return (
    <ScreenContainer className="p-0">
      {/* En-tête */}
      <View className="px-6 pt-6 pb-4">
        <Text className="text-4xl font-bold text-foreground">Rendez-vous</Text>
        <Text className="text-sm text-muted mt-2">
          {upcomingAppointments.length} à venir • {pastAppointments.length} passés
        </Text>
      </View>

      {/* Liste des rendez-vous */}
      {sortedAppointments.length > 0 ? (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {/* Rendez-vous à venir */}
          {upcomingAppointments.length > 0 && (
            <View className="px-6">
              <Text className="text-sm font-semibold text-muted mb-3 mt-4 uppercase tracking-wider">
                À venir
              </Text>
              {upcomingAppointments.map(item => (
                <View key={item.id}>
                  <AppointmentCard
                    appointment={item}
                    onPress={() => handleCardPress(item)}
                  />
                </View>
              ))}
            </View>
          )}

          {/* Rendez-vous passés */}
          {pastAppointments.length > 0 && (
            <View className="px-6">
              <Text className="text-sm font-semibold text-muted mb-3 mt-6 uppercase tracking-wider">
                Passés
              </Text>
              {pastAppointments.map(item => (
                <View key={item.id}>
                  <AppointmentCard
                    appointment={item}
                    onPress={() => handleCardPress(item)}
                  />
                </View>
              ))}
            </View>
          )}

          <View className="h-32" />
        </ScrollView>
      ) : (
        <View className="flex-1 items-center justify-center px-6">
          <View className="w-16 h-16 rounded-full bg-muted/10 items-center justify-center mb-4">
            <Text className="text-3xl">-</Text>
          </View>
          <Text className="text-lg font-semibold text-foreground mb-2">
            Aucun rendez-vous
          </Text>
          <Text className="text-sm text-muted text-center">
            Créez votre premier rendez-vous en appuyant sur le bouton ci-dessous
          </Text>
        </View>
      )}

      {/* Bouton flottant Ajouter */}
      <View className="absolute bottom-8 right-6">
        <Pressable
          onPress={() => {
            setSelectedAppointment(null);
            setShowForm(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          style={({ pressed }) => [
            {
              transform: [{ scale: pressed ? 0.93 : 1 }],
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <View className="bg-primary rounded-full w-16 h-16 items-center justify-center shadow-lg">
            <Text className="text-white text-3xl font-light">+</Text>
          </View>
        </Pressable>
      </View>

      {/* Modal Formulaire */}
      <Modal visible={showForm} animationType="slide">
        <View className="flex-1 bg-background">
          <View className="px-4 pt-4 pb-2 border-b border-border flex-row justify-between items-center">
            <Text className="text-xl font-semibold text-foreground">
              {selectedAppointment ? 'Modifier' : 'Ajouter'} un rendez-vous
            </Text>
            <Pressable onPress={() => setShowForm(false)}>
              <Text className="text-primary font-semibold text-lg">Fermer</Text>
            </Pressable>
          </View>
          <AppointmentForm
            initialData={selectedAppointment || undefined}
            onSubmit={selectedAppointment ? handleUpdateAppointment : handleAddAppointment}
            onCancel={() => setShowForm(false)}
          />
        </View>
      </Modal>

      {/* Modal Détail */}
      <Modal visible={showDetail} animationType="slide">
        <ScreenContainer className="p-4">
          <View className="flex-row justify-between items-start mb-4">
            <Text className="text-2xl font-bold text-foreground flex-1">
              Détails du rendez-vous
            </Text>
            <Pressable onPress={() => setShowDetail(false)}>
              <Text className="text-primary font-semibold text-lg">Fermer</Text>
            </Pressable>
          </View>

          {selectedAppointment && (
            <ScrollView className="flex-1">
              {/* Nom */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-muted mb-1">Personne/Entreprise</Text>
                <Text className="text-lg text-foreground">{selectedAppointment.name}</Text>
              </View>

              {/* Type */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-muted mb-1">Type</Text>
                <Text className="text-lg text-foreground">{selectedAppointment.type}</Text>
              </View>

              {/* Téléphone */}
              {selectedAppointment.phone && (
                <View className="mb-4">
                  <Text className="text-sm font-semibold text-muted mb-1">Téléphone</Text>
                  <Pressable
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  >
                    <Text className="text-lg text-primary">{selectedAppointment.phone}</Text>
                  </Pressable>
                </View>
              )}

              {/* Date */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-muted mb-1">Date</Text>
                <Text className="text-lg text-foreground">
                  {new Date(selectedAppointment.date).toLocaleDateString('fr-FR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Text>
              </View>

              {/* Heure */}
              <View className="mb-4">
                <Text className="text-sm font-semibold text-muted mb-1">Heure</Text>
                <Text className="text-lg text-foreground">{selectedAppointment.time}</Text>
              </View>

              {/* Lieu */}
              <View className="mb-6">
                <Text className="text-sm font-semibold text-muted mb-1">Lieu</Text>
                <Text className="text-lg text-foreground">{selectedAppointment.location}</Text>
              </View>

              {/* Boutons d'action */}
              <View className="gap-3">
                <Pressable
                  onPress={handleTestNotification}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View className="bg-warning rounded-lg py-3 items-center">
                    <Text className="text-white font-semibold">Tester la notification</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => {
                    setShowDetail(false);
                    setShowForm(true);
                  }}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View className="bg-primary rounded-lg py-3 items-center">
                    <Text className="text-white font-semibold">Modifier</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={handleDeleteAppointment}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View className="bg-error rounded-lg py-3 items-center">
                    <Text className="text-white font-semibold">Supprimer</Text>
                  </View>
                </Pressable>

                <Pressable
                  onPress={() => setShowDetail(false)}
                  style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}
                >
                  <View className="bg-muted/20 rounded-lg py-3 items-center">
                    <Text className="text-foreground font-semibold">Fermer</Text>
                  </View>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </ScreenContainer>
      </Modal>
    </ScreenContainer>
  );
}
